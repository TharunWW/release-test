
# Deployment Execution Plan — Leave Management System (v1)

**Cloud**: AWS | **Region**: us-east-1 | **Account**: 869588908060
**Based on**: `release/plans/deployment-profile.md`

> **Approving this plan approves Terraform creating every resource below in AWS account
> `869588908060`, region `us-east-1`, and incurring the ~$8–10/month cost estimated in the
> deployment profile.**

## Resources to be Created (Operations stage — infrastructure only, no app deployed yet)

| # | Resource | Terraform type | Purpose |
|---|---|---|---|
| 1 | Default VPC lookup | `data.aws_vpc.default` | Use the account's existing default VPC — no new VPC created |
| 2 | Default subnets lookup | `data.aws_subnets.default` | Pick a subnet in the default VPC for the instance |
| 3 | Latest Amazon Linux 2023 AMI lookup | `data.aws_ami.al2023` | Base OS image for the instance |
| 4 | Application security group | `aws_security_group.app_sg` | Inbound: TCP 80 (HTTP) from `0.0.0.0/0`. Outbound: all. No SSH port opened. |
| 5 | JWT signing secret value | `random_password.jwt_secret` | Generates a random 48-char secret — never written to any file or variable |
| 6 | Secrets Manager secret | `aws_secretsmanager_secret.jwt_secret` + `aws_secretsmanager_secret_version.jwt_secret` | Stores the JWT secret for the backend to read at runtime |
| 7 | EC2 IAM role | `aws_iam_role.app_instance_role` | Assumed by the EC2 instance |
| 8 | SSM managed-instance policy attachment | `aws_iam_role_policy_attachment.ssm_core` | Lets AWS Systems Manager manage/run commands on the instance (no SSH needed) |
| 9 | Secrets read policy | `aws_iam_role_policy.secrets_read` | Grants the instance role `secretsmanager:GetSecretValue` on only the one JWT secret above |
| 10 | EC2 instance profile | `aws_iam_instance_profile.app_instance_profile` | Attaches the role to the instance |
| 11 | Application server | `aws_instance.app_server` (`t3.micro`) | Runs Node.js + nginx; `user_data` installs Node.js, nginx and confirms the SSM agent is running (preinstalled on AL2023) |
| 12 | Elastic IP | `aws_eip.app_eip` | Stable public address for the instance, independent of stop/start |

## Outputs Published (non-sensitive only)
- `app_url` — `http://<elastic-ip>`
- `health_check_url` — `http://<elastic-ip>/api/health`
- `instance_id` — for the Deployment stage's SSM-based deploy script to target
- `secret_arn` — ARN only (not the secret value) for the deploy script/instance to reference

## What Happens After Approval
1. You approve this plan (below).
2. `release/terraform/main.tf`, `variables.tf`, `outputs.tf` and `release/cicd/release-pipeline.yml`
   are written (exact pipeline content is pre-generated — not authored by me) and sent for
   your approval.
3. Once those are approved, the release pipeline is registered and triggered. It installs
   Terraform, creates the S3 state bucket if missing, and runs `init` / `plan` / `apply`.
4. `terraform-plan.txt` and `terraform-outputs.json` are committed back to the branch by the
   pipeline, and the `deployment-runbook.md` / `release-summary.md` are written from those
   real results.
5. No application code is deployed in this stage — that happens next, in the Deployment stage,
   once Operations is approved and provisioned.

## Explicitly Not Created
- ❌ No new VPC, NAT gateway, or load balancer
- ❌ No RDS/managed database (SQLite is a local file on the instance's disk)
- ❌ No SSH key pair or open port 22
- ❌ No `.tfvars`, `.env`, or any file containing the JWT secret value or AWS credentials
