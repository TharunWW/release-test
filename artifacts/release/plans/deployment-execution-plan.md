# Deployment Execution Plan — Leave Management System (v1)

> **Approving this plan authorizes creating the resources listed below in AWS account
> `869588908060`, region `us-east-1`, and incurring the estimated ~$8–10/month cost.**

## Resources To Be Created (Terraform — Operations stage)

| # | Resource | Purpose |
|---|---|---|
| 1 | `aws_instance` (t3.micro, Amazon Linux 2023) | Runs the Node.js backend (systemd service) + nginx (reverse proxy + static frontend host) |
| 2 | `aws_eip` + association | Stable public IP for the instance, survives instance replacement |
| 3 | `aws_security_group` | Allows inbound HTTP (80) and HTTPS (443, reserved/unused) from the internet; no SSH port open |
| 4 | `aws_iam_role` + `aws_iam_instance_profile` | Grants the instance: SSM Session Manager access (no SSH key needed), read access to the deploy artifact S3 bucket, and read access to the JWT secret |
| 5 | `aws_s3_bucket` (deploy artifacts) | Destination for the built backend + frontend bundle the deploy script uploads; the instance pulls from here during deployment |
| 6 | `aws_secretsmanager_secret` + `random_password` | Terraform-generated JWT signing secret, fetched by the instance at deploy time — never written to any file in this repo |

## Resources To Be Created Later (Deployment stage)
- Additional Terraform outputs: `app_url`, `health_check_url` (computed from the Elastic IP created above — no new resources)
- `release/deploy/deploy.sh` — builds both units, uploads the artifact to the S3 bucket above, and triggers the instance (via SSM Run Command) to pull it down, install dependencies, and restart the backend service + nginx

## Explicitly Out of Scope for v1
- Custom domain name, TLS certificate / HTTPS termination
- Load balancer, auto-scaling, multi-AZ
- Managed database service (SQLite file on the instance's EBS volume is used, per the approved tech stack)
- Automated backup of the SQLite data file

## Sequencing
1. Operations stage (this stage): create steps 1–6 above via Terraform, applied by the release pipeline
2. Deployment stage: add the two outputs, write and run the deploy script, confirm the app answers at `app_url`

## Estimated Monthly Cost
~$8–10/month (t3.micro on-demand, EBS root volume, Elastic IP while attached, Secrets Manager secret, negligible S3 storage/requests)
