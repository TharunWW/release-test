#!/usr/bin/env bash
# Release / Deployment stage - Leave Management System (AWS, single EC2 instance, no SSH).
#
# Run by the release pipeline's "Deploy the application" step. By the time this runs:
#   - $AWS_ACCESS_KEY_ID / $AWS_SECRET_ACCESS_KEY / $AWS_REGION / $AWS_DEFAULT_REGION are
#     already exported by the pipeline (this project's repository secrets/vars).
#   - Every Terraform output is already exported as TF_OUT_<NAME> (upper-cased).
#   - $AIDLC_WORKSPACE is the repo root (so code/backend, code/frontend resolve).
#
# What this does:
#   1. Packages the backend source WITHOUT node_modules (its native module better-sqlite3 must be
#      compiled on the instance itself - a binary built on the CI runner needs a newer glibc than
#      Amazon Linux 2023 has) and builds the frontend (npm install && npm run build, pointed at
#      the instance's own public IP). `npm install` is used because there is no package-lock.json.
#   2. Uploads both as tarballs to the Terraform-created S3 deploy-artifacts bucket.
#   3. Uses AWS Systems Manager Run Command (no SSH) to pull the tarballs onto the instance,
#      install build tools, run `npm install --omit=dev --build-from-source` for the backend,
#      write the backend .env from Secrets Manager, install a systemd unit for the backend
#      and an nginx vhost (static frontend + reverse proxy for /api and /health), start both,
#      and check the app answers locally - retrying while the backend starts, and printing
#      the backend journal and nginx status if it never does.
#   4. Waits for the SSM command to finish and fails loudly if it didn't succeed.
#
# The pipeline's "Check the application is up" step then polls the public health_check_url.

set -euo pipefail

WORKSPACE="${AIDLC_WORKSPACE:-$(pwd)}"
INSTANCE_ID="${TF_OUT_INSTANCE_ID:?missing TF_OUT_INSTANCE_ID - run Terraform apply first}"
PUBLIC_IP="${TF_OUT_PUBLIC_IP:?missing TF_OUT_PUBLIC_IP}"
DEPLOY_BUCKET="${TF_OUT_DEPLOY_ARTIFACTS_BUCKET:?missing TF_OUT_DEPLOY_ARTIFACTS_BUCKET}"
JWT_SECRET_ARN="${TF_OUT_JWT_SECRET_ARN:?missing TF_OUT_JWT_SECRET_ARN}"
REGION="${AWS_REGION:-${AWS_DEFAULT_REGION:?missing AWS region}}"

echo "=== [1/4] Packaging backend source (no node_modules - built on the instance) ==="
cd "$WORKSPACE/code/backend"
rm -f /tmp/backend.tar.gz
tar czf /tmp/backend.tar.gz --exclude='./node_modules' --exclude='./data' --exclude='./tests' --exclude='./.env' .

echo "=== [1/4] Building frontend artifact (API base = http://${PUBLIC_IP}) ==="
cd "$WORKSPACE/code/frontend"
npm install
VITE_API_BASE_URL="http://${PUBLIC_IP}" npm run build
rm -f /tmp/frontend.tar.gz
tar czf /tmp/frontend.tar.gz -C dist .

echo "=== [2/4] Uploading artifacts to s3://${DEPLOY_BUCKET}/releases/ ==="
aws s3 cp /tmp/backend.tar.gz  "s3://${DEPLOY_BUCKET}/releases/backend.tar.gz"  --region "$REGION"
aws s3 cp /tmp/frontend.tar.gz "s3://${DEPLOY_BUCKET}/releases/frontend.tar.gz" --region "$REGION"

echo "=== [3/4] Waiting for the instance to be registered with SSM ==="
SSM_ONLINE="false"
for i in $(seq 1 30); do
  PING=$(aws ssm describe-instance-information \
    --filters "Key=InstanceIds,Values=${INSTANCE_ID}" \
    --region "$REGION" \
    --query "InstanceInformationList[0].PingStatus" --output text 2>/tmp/ssm-describe.err) || {
      echo "describe-instance-information failed:"; cat /tmp/ssm-describe.err; PING="Error"; }
  echo "Attempt $i/30: SSM PingStatus=${PING}"
  if [ "$PING" = "Online" ]; then SSM_ONLINE="true"; break; fi
  sleep 10
done
if [ "$SSM_ONLINE" != "true" ]; then
  echo "##[error]Instance ${INSTANCE_ID} never registered Online with SSM - cannot deploy without SSH."
  aws ec2 describe-instances --instance-ids "$INSTANCE_ID" --region "$REGION" \
    --query "Reservations[0].Instances[0].{State:State.Name,Profile:IamInstanceProfile.Arn,PublicIp:PublicIpAddress,Subnet:SubnetId}" \
    --output table || true
  aws ec2 get-console-output --instance-id "$INSTANCE_ID" --region "$REGION" --latest \
    --query Output --output text 2>&1 | tail -n 60 || true
  exit 1
fi

echo "=== [3/4] Sending the deployment script via SSM Run Command ==="
cat > /tmp/remote-deploy.sh <<REMOTE_EOF
#!/bin/bash
set -euo pipefail
export HOME=/root
DEPLOY_BUCKET="${DEPLOY_BUCKET}"
JWT_SECRET_ARN="${JWT_SECRET_ARN}"
REGION="${REGION}"
PUBLIC_IP="${PUBLIC_IP}"

if ! command -v node >/dev/null 2>&1; then
  curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
  dnf install -y nodejs
fi
if ! command -v nginx >/dev/null 2>&1; then
  dnf install -y nginx
fi
# Build tools for compiling better-sqlite3 against this instance's own glibc.
dnf install -y gcc-c++ make python3

mkdir -p /opt/app/backend /opt/app/frontend
aws s3 cp "s3://\${DEPLOY_BUCKET}/releases/backend.tar.gz" /tmp/backend.tar.gz --region "\${REGION}"
aws s3 cp "s3://\${DEPLOY_BUCKET}/releases/frontend.tar.gz" /tmp/frontend.tar.gz --region "\${REGION}"

systemctl stop leave-mgmt-backend 2>/dev/null || true
rm -rf /opt/app/backend/* /opt/app/frontend/*
tar xzf /tmp/backend.tar.gz -C /opt/app/backend
tar xzf /tmp/frontend.tar.gz -C /opt/app/frontend
mkdir -p /opt/app/backend/data

echo "--- installing backend dependencies on the instance (compiling native modules) ---"
cd /opt/app/backend
npm install --omit=dev --build-from-source
node -e "require('better-sqlite3'); console.log('better-sqlite3 loads OK')"

JWT_SECRET_VALUE=\$(aws secretsmanager get-secret-value --secret-id "\${JWT_SECRET_ARN}" --region "\${REGION}" --query SecretString --output text)

cat > /opt/app/backend/.env <<ENV_EOF
PORT=5000
JWT_SECRET=\${JWT_SECRET_VALUE}
JWT_EXPIRES_IN=24h
DB_PATH=/opt/app/backend/data/leave_management.sqlite
CORS_ORIGIN=http://\${PUBLIC_IP}
ENV_EOF

cat > /etc/systemd/system/leave-mgmt-backend.service <<SERVICE_EOF
[Unit]
Description=Leave Management System Backend
After=network.target

[Service]
Type=simple
WorkingDirectory=/opt/app/backend
ExecStart=/usr/bin/node src/server.js
EnvironmentFile=/opt/app/backend/.env
Restart=on-failure
RestartSec=3
User=root

[Install]
WantedBy=multi-user.target
SERVICE_EOF

cat > /etc/nginx/conf.d/leave-mgmt.conf <<NGINX_EOF
server {
    listen 80 default_server;
    server_name _;

    root /opt/app/frontend;
    index index.html;

    location /api/ {
        proxy_pass http://127.0.0.1:5000;
        proxy_set_header Host \\\$host;
        proxy_set_header X-Real-IP \\\$remote_addr;
    }

    location /health {
        proxy_pass http://127.0.0.1:5000;
    }

    location / {
        try_files \\\$uri \\\$uri/ /index.html;
    }
}
NGINX_EOF
rm -f /etc/nginx/conf.d/default.conf || true

systemctl daemon-reload
systemctl enable leave-mgmt-backend
systemctl restart leave-mgmt-backend
systemctl enable nginx
systemctl restart nginx

echo "--- local health check on the instance (retrying while the backend starts) ---"
OK=0
for n in \$(seq 1 20); do
  if curl -sf http://127.0.0.1:5000/health >/dev/null; then OK=1; break; fi
  sleep 3
done
if [ "\$OK" != "1" ]; then
  echo "Backend did not answer on :5000. Diagnostics:"
  systemctl status leave-mgmt-backend --no-pager || true
  journalctl -u leave-mgmt-backend --no-pager -n 60 || true
  exit 1
fi
echo "backend /health OK"
if ! curl -sf http://127.0.0.1/health; then
  echo "nginx did not proxy /health. Diagnostics:"
  nginx -t 2>&1 || true
  systemctl status nginx --no-pager || true
  tail -n 30 /var/log/nginx/error.log || true
  exit 1
fi
echo ""
echo "--- backend process status ---"
systemctl is-active leave-mgmt-backend
REMOTE_EOF

COMMAND_ID=$(aws ssm send-command \
  --instance-ids "$INSTANCE_ID" \
  --document-name "AWS-RunShellScript" \
  --comment "leave-mgmt deploy" \
  --timeout-seconds 900 \
  --parameters "commands=$(jq -Rs -c 'split("\n")' /tmp/remote-deploy.sh)" \
  --region "$REGION" \
  --query "Command.CommandId" --output text)

echo "SSM command id: ${COMMAND_ID} - waiting for completion..."
STATUS="Pending"
for i in $(seq 1 90); do
  STATUS=$(aws ssm get-command-invocation \
    --command-id "$COMMAND_ID" --instance-id "$INSTANCE_ID" --region "$REGION" \
    --query "Status" --output text 2>/dev/null || echo "Pending")
  echo "Attempt $i/90: status=${STATUS}"
  case "$STATUS" in
    Success) break ;;
    Failed|Cancelled|TimedOut)
      echo "##[error]SSM deployment command finished with status: ${STATUS}"
      aws ssm get-command-invocation --command-id "$COMMAND_ID" --instance-id "$INSTANCE_ID" --region "$REGION" \
        --query "{Out:StandardOutputContent,Err:StandardErrorContent}" --output json || true
      exit 1
      ;;
  esac
  sleep 10
done

if [ "$STATUS" != "Success" ]; then
  echo "##[error]SSM command did not reach Success within the timeout (last status: ${STATUS})"
  exit 1
fi

echo "=== [4/4] Deployment command succeeded - remote output: ==="
aws ssm get-command-invocation \
  --command-id "$COMMAND_ID" --instance-id "$INSTANCE_ID" --region "$REGION" \
  --query "StandardOutputContent" --output text

echo "=== Deploy script complete. App should be reachable at http://${PUBLIC_IP} ==="
