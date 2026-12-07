# Release Summary — Operations Stage — Task Manager

**Requirement version**: 1
**Cloud**: AWS, region `us-east-1` (account `869588908060`)
**Pipeline**: `aidlc-release-8695a` — run [`47334664418`](https://github.com/TharunWW/release-test/actions/runs/47334664418) — **succeeded**

## Outcome

All 31 planned infrastructure resources were created successfully: a dedicated VPC with 2 public subnets, an EC2 instance for the Backend API, an RDS PostgreSQL instance, an S3 static-website bucket for the Frontend, security groups restricting DB access to the backend only, an IAM role/instance profile for the backend, and 3 Secrets Manager secrets (DB password, JWT secret, seeded admin password) — all generated randomly and never committed to any file.

## Issues hit and resolved during provisioning

| # | Symptom | Root cause | Fix |
|---|---|---|---|
| 1 | `apply` exited 1 with no resource-level error in the log | Account-level S3 Block Public Access overriding the frontend bucket's public-read website policy | Added `aws_s3_account_public_access_block` (all 4 settings `false`), applied before the bucket policy |
| 2 | `Error: invalid value for name (cannot begin with sg-)` | AWS reserves the `sg-` prefix for auto-generated security group IDs; both security groups used `sg-*` names | Renamed to `backend-sg-${var.name_suffix}` / `db-sg-${var.name_suffix}` |

Both fixes are reflected in the currently-committed `artifacts/release/terraform/main.tf`.

## Live outputs

| Output | Value |
|---|---|
| App URL (frontend, not yet deployed) | `http://task-manager-fe-8695a-mdw0gf.s3-website-us-east-1.amazonaws.com` |
| Backend URL (not yet deployed) | `http://ec2-13-220-57-173.compute-1.amazonaws.com` |
| Health check URL | `http://ec2-13-220-57-173.compute-1.amazonaws.com/health` |
| Backend instance ID | `i-0aaee89dd3f5474eb` |
| Frontend S3 bucket | `task-manager-fe-8695a-mdw0gf` |

## Estimated cost

~$25–30/month (t3.micro EC2, db.t3.micro RDS, S3 storage/requests, Secrets Manager), as approved in `deployment-profile.md`.

## Status

**Operations stage: COMPLETE.** Infrastructure exists but no application code has been deployed onto it yet — `health_check_url` will not answer until the Deployment stage runs. See `runbooks/deployment-runbook.md` for operational details.
