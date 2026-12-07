# Deployment Runbook — Task Manager (AWS, us-east-1)

> Generated from the successful release pipeline run (`aidlc-release-8695a`, run ID `47334664418`) and its committed `terraform-outputs.json` / `terraform-plan.txt`. This runbook covers the infrastructure created by the **Operations** stage. Application deployment onto this infrastructure happens in the **Deployment** stage.

## What was provisioned

A dedicated VPC (`vpc-task-manager-8695a`, `10.42.0.0/16`) with 2 public subnets across `us-east-1a`/`us-east-1b`, an Internet Gateway and public route table, containing:

| Resource | Identifier | Purpose |
|---|---|---|
| EC2 instance | `i-0aaee89dd3f5474eb` (`ec2-backend-8695a`, t3.micro) | Runs the Backend API (Node/Express + Prisma) |
| RDS PostgreSQL | `db-task-manager-8695a` (db.t3.micro, engine 15) | Application database, not publicly accessible |
| S3 static website bucket | `task-manager-fe-8695a-mdw0gf` | Hosts the Frontend Web App build |
| Security group `backend-sg-8695a` | — | Allows inbound HTTP (80) from anywhere to the backend |
| Security group `db-sg-8695a` | — | Allows inbound Postgres (5432) only from `backend-sg-8695a` |
| IAM role `role-backend-8695a` + instance profile | — | Grants the backend instance read access to its 3 Secrets Manager secrets, plus SSM managed-instance access |
| Secrets Manager secrets | `task-manager/8695a/db-password`, `task-manager/8695a/jwt-secret`, `task-manager/8695a/admin-seed-password` | Auto-generated (random_password), never committed to any file |

**Totals**: 31 resources created, 0 changed, 0 destroyed (per `terraform-plan.txt`).

## Live endpoints (from `terraform-outputs.json`)

| Output | Value |
|---|---|
| `app_url` | `http://task-manager-fe-8695a-mdw0gf.s3-website-us-east-1.amazonaws.com` |
| `backend_url` | `http://ec2-13-220-57-173.compute-1.amazonaws.com` |
| `health_check_url` | `http://ec2-13-220-57-173.compute-1.amazonaws.com/health` |

At this point (end of Operations), the EC2 instance and S3 bucket exist but have **no application code deployed yet** — `health_check_url` will not answer successfully until the Deployment stage runs.

## Secrets — how to retrieve them (never stored in any file)

```bash
aws secretsmanager get-secret-value --secret-id task-manager/8695a/db-password --query SecretString --output text
aws secretsmanager get-secret-value --secret-id task-manager/8695a/jwt-secret --query SecretString --output text
aws secretsmanager get-secret-value --secret-id task-manager/8695a/admin-seed-password --query SecretString --output text
```

The backend instance's IAM role (`role-backend-8695a`) can read these directly at runtime — no manual copying required once the Deployment stage wires them in as environment variables.

## Operational notes

- **Database access**: `db-sg-8695a` only accepts connections from `backend-sg-8695a` — there is no public access to RDS. To run one-off `psql`/Prisma migration commands manually, do so from the backend EC2 instance (e.g. via SSM Session Manager, enabled via the attached `AmazonSSMManagedInstanceCore` policy) rather than from a local machine.
- **Re-running the pipeline**: the release pipeline (`aidlc-release-8695a`) is idempotent — re-triggering it re-runs `terraform plan`/`apply` against the same state (stored in S3), so it will show "0 to add" if nothing changed.
- **Troubleshooting apply failures**: two issues were hit and fixed during this provisioning run:
  1. Account-level S3 Block Public Access overriding the frontend bucket's public-read policy — fixed with an `aws_s3_account_public_access_block` resource set to allow the bucket's public website policy.
  2. AWS rejects security group `name` values starting with the reserved `sg-` prefix — renamed to `backend-sg-*` / `db-sg-*` (suffix instead of prefix).
- **Cost**: ~$25–30/month (t3.micro EC2 + db.t3.micro RDS + S3 + Secrets Manager), as estimated in the approved deployment profile.
- **Teardown**: destroying this infrastructure must go through Terraform (`terraform destroy` run via a pipeline change), never manually in the AWS console — manual deletion would desync the Terraform state.

## Next step

Proceed to the **Deployment** stage to build and ship the actual application code onto this infrastructure (backend to the EC2 instance, frontend build to the S3 bucket), and to confirm `health_check_url` answers successfully.
