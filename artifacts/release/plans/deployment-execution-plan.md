# Deployment Execution Plan

**Project**: Leave Management System   **Cloud**: AWS   **Region**: us-east-1   **CI**: GitHub Actions

## Resources to create

| # | Resource | Type (Terraform) | Name | Size / tier | Hosts / purpose |
|---|---|---|---|---|---|
| 1 | Project VPC | aws_vpc | lms-vpc-\<suffix\> | 10.42.0.0/16 | Isolated network for this project (no default VPC relied upon) |
| 2 | Internet gateway | aws_internet_gateway | lms-igw-\<suffix\> | — | Public internet access for the subnet |
| 3 | Public subnet | aws_subnet | lms-subnet-\<suffix\> | 10.42.1.0/24, 1 AZ | Hosts the EC2 instance |
| 4 | Route table + association | aws_route_table / aws_route_table_association | lms-rt-\<suffix\> | — | Routes subnet traffic to the internet gateway |
| 5 | Security group | aws_security_group | lms-sg-\<suffix\> | — | Inbound: TCP 80 (HTTP) from anywhere. No SSH port open. Outbound: all |
| 6 | IAM role + instance profile | aws_iam_role / aws_iam_instance_profile | lms-ec2-role-\<suffix\> | — | Lets the instance use SSM Session Manager (no SSH key) and read its JWT secret from Secrets Manager |
| 7 | JWT secret (generated) | random_password + aws_secretsmanager_secret(+version) | lms-jwt-secret-\<suffix\> | 48 chars | The backend's `JWT_SECRET` — generated once, never hand-written |
| 8 | EC2 instance | aws_instance | lms-app-\<suffix\> | t3.micro, Amazon Linux 2023 | Runs the Node/Express backend (PM2) + nginx reverse proxy + static frontend build |
| 9 | Elastic IP (+ association) | aws_eip / aws_eip_association | lms-eip-\<suffix\> | — | Stable public address for the app, independent of instance restarts |

## Design mapping
N/A — Infrastructure Design was skipped for this Simple workflow; this plan was derived directly from Build's actual stack (see `deployment-profile.md`), not mapped from a prior cloud-specific design.

## How it is created
1. AI-DLC's release pipeline runs on GitHub Actions: installs Terraform, creates the Terraform state storage if missing (an S3 bucket), then runs `terraform init`, `plan` and `apply` on the three Terraform files.
2. The plan and the (non-sensitive) outputs are committed to `artifacts/release/results/`.

## Not in this step
The application code is not deployed yet — this step only creates the server, network, security group, IAM role and secret it will run on. The next stage (Deployment) builds the frontend, copies both units onto this instance, and starts the app.

## Cost note
Roughly **$8–10/month** once created — mainly the `t3.micro` instance (~$7.50/mo); the Elastic IP is free while attached to a running instance, and the Secrets Manager secret is ~$0.40/mo. Billed to AWS account `869588908060`.
