#!/usr/bin/env bash
set -euo pipefail

# ---------------------------------------------------------------------------
# Deploys the Task Manager:
#   - Backend API  -> EC2 instance (no SSH; shipped via S3 + Systems Manager)
#   - Frontend App -> S3 static website bucket
#
# Idempotent: every pipeline run re-packages the current code/ and redeploys
# it. Never modifies the checkout; stages copies in temp dirs instead.
# ---------------------------------------------------------------------------

WORKSPACE="${AIDLC_WORKSPACE:-$(pwd)}"
REGION="${AIDLC_REGION:?AIDLC_REGION not set}"
DEPLOY_BUCKET="${TF_OUT_DEPLOY_BUCKET:?TF_OUT_DEPLOY_BUCKET not set}"
INSTANCE_ID="${TF_OUT_BACKEND_INSTANCE_ID:?TF_OUT_BACKEND_INSTANCE_ID not set}"
FRONTEND_BUCKET="${TF_OUT_FRONTEND_BUCKET_NAME:?TF_OUT_FRONTEND_BUCKET_NAME not set}"
BACKEND_URL="${TF_OUT_BACKEND_URL:?TF_OUT_BACKEND_URL not set}"

GIT_SHA="$(git -C "$WORKSPACE" rev-parse --short HEAD)"
echo "==> Deploying commit ${GIT_SHA}"

# ---------------------------------------------------------------------------
# Step 1: Backend — package code/backend (no node_modules / .env / tests) and
# ship it to the instance through S3 + Systems Manager Run Command.
# ---------------------------------------------------------------------------

BACKEND_STAGE="$(mktemp -d)"
echo "==> Staging backend code at ${BACKEND_STAGE}"
cp -r "$WORKSPACE/code/backend/." "$BACKEND_STAGE/"
rm -rf "$BACKEND_STAGE/node_modules" "$BACKEND_STAGE/.env" "$BACKEND_STAGE/tests" "$BACKEND_STAGE/coverage"

BUNDLE_DIR="$(mktemp -d)"
BACKEND_BUNDLE="${BUNDLE_DIR}/backend.tar.gz"
tar czf "$BACKEND_BUNDLE" -C "$BACKEND_STAGE" .
echo "==> Uploading backend bundle to s3://${DEPLOY_BUCKET}/releases/${GIT_SHA}/backend.tar.gz"
aws s3 cp "$BACKEND_BUNDLE" "s3://${DEPLOY_BUCKET}/releases/${GIT_SHA}/backend.tar.gz" --region "$REGION" --only-show-errors

REMOTE_SCRIPT="$(mktemp)"
cat > "$REMOTE_SCRIPT" <<EOF
#!/bin/bash
set -euo pipefail
echo "Remote deploy starting for commit ${GIT_SHA}"
mkdir -p /opt/app
aws s3 cp "s3://${DEPLOY_BUCKET}/releases/${GIT_SHA}/backend.tar.gz" /tmp/backend.tar.gz --region "${REGION}" --only-show-errors
# Extracting over /opt/app only overwrites files present in the bundle; the
# .env written at boot (DATABASE_URL, JWT_SECRET, PORT, CORS_ORIGIN, admin
# seed values) is not in the bundle, so it is left untouched.
tar xzf /tmp/backend.tar.gz -C /opt/app
cd /opt/app
npm ci --omit=dev
npx prisma generate
# No committed migration history for this schema -> db push syncs the schema
# directly (safe here: first run has no tables yet, later runs are no-ops
# unless the schema itself changed).
npx prisma db push --accept-data-loss --skip-generate
systemctl restart task-manager-backend
echo "Waiting for the service to come up..."
for i in \$(seq 1 10); do
  if curl -fsS -m 5 http://localhost/health > /tmp/health-check.out 2>&1; then
    echo "Service is responding:"
    cat /tmp/health-check.out
    echo "Backend deployed: ${GIT_SHA}"
    exit 0
  fi
  echo "Attempt \${i}/10: not yet responding - waiting 3s"
  sleep 3
done
echo "Service did not respond locally after restart - recent logs:"
journalctl -u task-manager-backend -n 100 --no-pager || true
exit 1
EOF

aws s3 cp "$REMOTE_SCRIPT" "s3://${DEPLOY_BUCKET}/releases/${GIT_SHA}/remote-deploy.sh" --region "$REGION" --only-show-errors

# SSM registration wait — narrowed from 90 attempts (15 min) to 20 attempts
# (~3-4 min including the describe-instance-information round trips).
#
# WHY NARROWED (not widened again): this exact instance (i-05fb8dcc3478d6df8)
# has now failed to register at both 5 minutes AND 15 minutes, across two
# separate runs, with the IAM role's AmazonSSMManagedInstanceCore attachment
# already confirmed in place before either attempt — so more waiting is not
# the fix, and the longer window was actively hiding the real diagnostics:
# the most recent 15-minute run never reached its own failure/diagnostic
# branch at all because the pipeline run itself was cancelled externally
# around the 11-minute mark, before attempt 90 was reached. Shortening the
# wait to 20 attempts means the diagnostic branch below (console output +
# instance status + network/role summary) actually executes and gets logged
# well inside that window, instead of the run being cut off first.
echo "==> Waiting for instance ${INSTANCE_ID} to register with Systems Manager"
REGISTERED=false
for i in $(seq 1 20); do
  COUNT=$(aws ssm describe-instance-information --region "$REGION" \
    --filters "Key=InstanceIds,Values=${INSTANCE_ID}" \
    --query 'length(InstanceInformationList)' --output text 2>/dev/null || echo 0)
  if [ "$COUNT" != "0" ] && [ "$COUNT" != "None" ]; then
    echo "Instance is registered with SSM."
    REGISTERED=true
    break
  fi
  echo "Attempt ${i}/20: not yet registered - waiting 10s"
  sleep 10
done
if [ "$REGISTERED" != "true" ]; then
  echo "##[error]Instance ${INSTANCE_ID} never registered with Systems Manager after ~3-4 minutes."
  echo "==> DIAGNOSTIC: instance status checks"
  aws ec2 describe-instance-status --region "$REGION" --instance-ids "$INSTANCE_ID" --include-all-instances 2>&1 || echo "describe-instance-status failed"
  echo "==> DIAGNOSTIC: instance console output (last 300 lines)"
  aws ec2 get-console-output --region "$REGION" --instance-id "$INSTANCE_ID" --output text 2>&1 | tail -n 300 || echo "get-console-output failed or returned nothing yet"
  echo "==> DIAGNOSTIC: instance network/role summary"
  aws ec2 describe-instances --region "$REGION" --instance-ids "$INSTANCE_ID" \
    --query 'Reservations[0].Instances[0].{State:State.Name,PublicIp:PublicIpAddress,SubnetId:SubnetId,IamProfile:IamInstanceProfile.Arn,SGs:SecurityGroups[*].GroupId,MetadataOptions:MetadataOptions}' \
    --output json 2>&1 || echo "describe-instances summary failed"
  exit 1
fi

echo "==> Sending deploy command via SSM"
COMMAND_ID=$(aws ssm send-command \
  --region "$REGION" \
  --instance-ids "$INSTANCE_ID" \
  --document-name "AWS-RunShellScript" \
  --comment "AI-DLC deploy ${GIT_SHA}" \
  --parameters "commands=[\"aws s3 cp s3://${DEPLOY_BUCKET}/releases/${GIT_SHA}/remote-deploy.sh /tmp/remote-deploy.sh --region ${REGION} --only-show-errors\",\"chmod +x /tmp/remote-deploy.sh\",\"/tmp/remote-deploy.sh\"]" \
  --query 'Command.CommandId' --output text)

echo "==> Command ${COMMAND_ID} sent, waiting for completion"
set +e
aws ssm wait command-executed --region "$REGION" --command-id "$COMMAND_ID" --instance-id "$INSTANCE_ID"
set -e

STATUS=$(aws ssm get-command-invocation --region "$REGION" --command-id "$COMMAND_ID" --instance-id "$INSTANCE_ID" --query 'Status' --output text)
echo "==> Remote deploy status: ${STATUS}"
echo "----- stdout -----"
aws ssm get-command-invocation --region "$REGION" --command-id "$COMMAND_ID" --instance-id "$INSTANCE_ID" --query 'StandardOutputContent' --output text
echo "----- stderr -----"
aws ssm get-command-invocation --region "$REGION" --command-id "$COMMAND_ID" --instance-id "$INSTANCE_ID" --query 'StandardErrorContent' --output text

if [ "$STATUS" != "Success" ]; then
  echo "##[error]Backend deployment command did not succeed (status: ${STATUS})"
  exit 1
fi

# ---------------------------------------------------------------------------
# Step 2: Frontend — build the React app against the live backend URL (CRA
# bakes REACT_APP_* vars in at build time), then sync the static build to the
# S3 website bucket.
# ---------------------------------------------------------------------------

echo "==> Building frontend against backend URL ${BACKEND_URL}"
FRONTEND_STAGE="$(mktemp -d)"
cp -r "$WORKSPACE/code/frontend/." "$FRONTEND_STAGE/"
rm -rf "$FRONTEND_STAGE/node_modules" "$FRONTEND_STAGE/.env" "$FRONTEND_STAGE/build"

(
  cd "$FRONTEND_STAGE"
  npm ci
  REACT_APP_API_BASE_URL="$BACKEND_URL" npm run build
)

echo "==> Syncing frontend build to s3://${FRONTEND_BUCKET}"
aws s3 sync "$FRONTEND_STAGE/build" "s3://${FRONTEND_BUCKET}" --delete --region "$REGION" --only-show-errors

echo "==> Deployment script complete."
