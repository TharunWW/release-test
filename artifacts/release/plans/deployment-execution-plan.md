# Deployment Execution Plan

**Project**: Task Manager Web App   **Cloud**: AWS   **Region**: us-east-1   **CI**: GitHub Actions

## Resources to create

| # | Resource | Type (Terraform) | Name | Size / tier | Hosts / purpose |
|---|---|---|---|---|---|
| 1 | VPC | `aws_vpc` | `vpc-task-manager-<suffix>` | `10.42.0.0/16` | Dedicated network for this project |
| 2 | Internet gateway | `aws_internet_gateway` | `igw-task-manager-<suffix>` | — | Public internet access |
| 3 | Public subnet A | `aws_subnet` | `subnet-public-a-<suffix>` | `10.42.1.0/24` | Backend EC2 + one DB subnet-group slot |
| 4 | Public subnet B | `aws_subnet` | `subnet-public-b-<suffix>` | `10.42.2.0/24` | Second DB subnet-group slot (different AZ, required by RDS) |
| 5 | Route table + associations | `aws_route_table` / `aws_route_table_association` | `rt-public-<suffix>` | — | Routes both subnets to the internet gateway |
| 6 | Backend security group | `aws_security_group` | `sg-backend-<suffix>` | — | Allows inbound HTTP (80) from anywhere |
| 7 | Database security group | `aws_security_group` | `sg-db-<suffix>` | — | Allows inbound Postgres (5432) only from the backend |
| 8 | DB subnet group | `aws_db_subnet_group` | `dbsubnet-task-manager-<suffix>` | — | Required by RDS across 2 AZs |
| 9 | PostgreSQL database | `aws_db_instance` | `db-task-manager-<suffix>` | `db.t3.micro`, 20 GB | Application data (Users, Tasks) |
| 10 | DB password secret | `aws_secretsmanager_secret` (+ version) | `task-manager/<suffix>/db-password` | — | Holds the generated RDS master password |
| 11 | JWT secret | `aws_secretsmanager_secret` (+ version) | `task-manager/<suffix>/jwt-secret` | — | Holds the generated JWT signing secret |
| 12 | Admin seed password secret | `aws_secretsmanager_secret` (+ version) | `task-manager/<suffix>/admin-seed-password` | — | Holds the generated seeded-admin initial password |
| 13 | EC2 IAM role + instance profile | `aws_iam_role` / `aws_iam_instance_profile` | `role-backend-<suffix>` | — | Lets the instance read its 3 secrets and receive SSM commands |
| 14 | Backend EC2 instance | `aws_instance` | `ec2-backend-<suffix>` | `t3.micro` | Runs `code/backend/` (Node/Express) under systemd on port 80 |
| 15 | Frontend S3 bucket (+ website config + public policy) | `aws_s3_bucket` (+ website config, public access block, policy) | `task-manager-fe-<suffix>-<rand>` | Standard storage | Serves `code/frontend/`'s production build — **this is the app's live URL** |

## Design mapping

The design's generic "Managed PaaS" compute/hosting is mapped to AWS as: EC2 (backend compute),
RDS (managed Postgres), S3 static website hosting (frontend) — see `deployment-profile.md` for
the full mapping table and rationale.

## How it is created

1. AI-DLC's release pipeline runs on GitHub Actions: installs Terraform, creates the Terraform
   state storage (an S3 bucket) if missing, then runs `terraform init`, `plan` and `apply` on
   the three files above.
2. The plan and the (non-sensitive) outputs are committed to `artifacts/release/results/`.
3. The backend instance's own boot script then fetches its 3 secrets from Secrets Manager
   (using its own IAM role — no secret ever leaves AWS or touches a committed file) and writes
   them into its local environment file, and prepares (but does not yet start) the systemd
   service that will run the application once it's deployed.

## Not in this step

The application code is not deployed yet — this creates the infrastructure it will run on.
Deploying `code/backend/` and `code/frontend/` onto these resources, and the first application
health check, happens in the next stage (Deployment).

## Cost note

These resources are billed to the configured AWS account (`869588908060`) from creation —
roughly **$25–30/month** (EC2 t3.micro ≈ $7.50, RDS db.t3.micro + storage ≈ $15, Secrets Manager
(3 secrets) ≈ $1.20, S3 + minor data transfer ≈ $1–2) while they exist.
