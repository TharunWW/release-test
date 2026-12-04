terraform {
  required_version = ">= 1.5.0"

  required_providers {
    aws = {
      source  = "hashicorp/aws"
      version = "~> 5.0"
    }
    random = {
      source  = "hashicorp/random"
      version = "~> 3.6"
    }
  }

  # bucket/key/region are supplied via -backend-config flags at `terraform init`
  # time by the release pipeline — never hardcoded here.
  backend "s3" {}
}

provider "aws" {
  region = var.region
}

locals {
  project_name = "leave-mgmt-${var.name_suffix}"
}

# ---------------------------------------------------------------------------
# AMI lookup — latest standard Amazon Linux 2023 (NOT the "minimal" variant,
# which ships without the SSM agent).
# ---------------------------------------------------------------------------
data "aws_ami" "al2023" {
  most_recent = true
  owners      = ["amazon"]

  filter {
    name   = "name"
    values = ["al2023-ami-2023*-x86_64"]
  }

  filter {
    name   = "virtualization-type"
    values = ["hvm"]
  }
}

# ---------------------------------------------------------------------------
# Networking — this project owns a small dedicated VPC rather than relying on
# an account's "default VPC", which is not guaranteed to exist (it does not,
# in this account/region: Terraform confirmed "no matching EC2 VPC found").
# ---------------------------------------------------------------------------
data "aws_availability_zones" "available" {
  state = "available"
}

resource "aws_vpc" "app" {
  cidr_block           = "10.42.0.0/16"
  enable_dns_support   = true
  enable_dns_hostnames = true

  tags = {
    Name    = "${local.project_name}-vpc"
    Project = "leave-management-system"
  }
}

resource "aws_subnet" "app_public" {
  vpc_id                  = aws_vpc.app.id
  cidr_block              = "10.42.1.0/24"
  availability_zone       = data.aws_availability_zones.available.names[0]
  map_public_ip_on_launch = true

  tags = {
    Name    = "${local.project_name}-public-subnet"
    Project = "leave-management-system"
  }
}

resource "aws_internet_gateway" "app" {
  vpc_id = aws_vpc.app.id

  tags = {
    Name    = "${local.project_name}-igw"
    Project = "leave-management-system"
  }
}

resource "aws_route_table" "app_public" {
  vpc_id = aws_vpc.app.id

  route {
    cidr_block = "0.0.0.0/0"
    gateway_id = aws_internet_gateway.app.id
  }

  tags = {
    Name    = "${local.project_name}-public-rt"
    Project = "leave-management-system"
  }
}

resource "aws_route_table_association" "app_public" {
  subnet_id      = aws_subnet.app_public.id
  route_table_id = aws_route_table.app_public.id
}

# ---------------------------------------------------------------------------
# Networking — security group (HTTP/HTTPS in, no SSH port open)
# ---------------------------------------------------------------------------
resource "aws_security_group" "app" {
  name        = "${local.project_name}-sg"
  description = "Allow inbound HTTP/HTTPS; no SSH port open (SSM-managed access only)"
  vpc_id      = aws_vpc.app.id

  ingress {
    description = "HTTP"
    from_port   = 80
    to_port     = 80
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  ingress {
    description = "HTTPS (reserved, unused in v1)"
    from_port   = 443
    to_port     = 443
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"]
  }

  egress {
    from_port   = 0
    to_port     = 0
    protocol    = "-1"
    cidr_blocks = ["0.0.0.0/0"]
  }

  tags = {
    Name    = "${local.project_name}-sg"
    Project = "leave-management-system"
  }
}

# ---------------------------------------------------------------------------
# Secrets — Terraform-generated JWT signing secret (never written to a file)
# ---------------------------------------------------------------------------
resource "random_password" "jwt_secret" {
  length  = 48
  special = true
}

resource "aws_secretsmanager_secret" "jwt_secret" {
  name        = "${local.project_name}-jwt-secret"
  description = "JWT signing secret for the Leave Management System backend"
}

resource "aws_secretsmanager_secret_version" "jwt_secret" {
  secret_id     = aws_secretsmanager_secret.jwt_secret.id
  secret_string = random_password.jwt_secret.result
}

# ---------------------------------------------------------------------------
# Deploy artifact storage
# ---------------------------------------------------------------------------
resource "aws_s3_bucket" "deploy_artifacts" {
  bucket = "${local.project_name}-deploy-artifacts"
}

resource "aws_s3_bucket_versioning" "deploy_artifacts" {
  bucket = aws_s3_bucket.deploy_artifacts.id
  versioning_configuration {
    status = "Enabled"
  }
}

resource "aws_s3_bucket_public_access_block" "deploy_artifacts" {
  bucket                  = aws_s3_bucket.deploy_artifacts.id
  block_public_acls       = true
  block_public_policy     = true
  ignore_public_acls      = true
  restrict_public_buckets = true
}

# ---------------------------------------------------------------------------
# IAM — instance role (SSM access, S3 read, Secrets Manager read)
# ---------------------------------------------------------------------------
data "aws_iam_policy_document" "ec2_assume_role" {
  statement {
    actions = ["sts:AssumeRole"]
    principals {
      type        = "Service"
      identifiers = ["ec2.amazonaws.com"]
    }
  }
}

resource "aws_iam_role" "app_instance" {
  name               = "${local.project_name}-instance-role"
  assume_role_policy = data.aws_iam_policy_document.ec2_assume_role.json
}

resource "aws_iam_role_policy_attachment" "ssm_core" {
  role       = aws_iam_role.app_instance.name
  policy_arn = "arn:aws:iam::aws:policy/AmazonSSMManagedInstanceCore"
}

data "aws_iam_policy_document" "app_instance_inline" {
  statement {
    sid       = "ReadDeployArtifacts"
    actions   = ["s3:GetObject", "s3:ListBucket"]
    resources = [aws_s3_bucket.deploy_artifacts.arn, "${aws_s3_bucket.deploy_artifacts.arn}/*"]
  }

  statement {
    sid       = "ReadJwtSecret"
    actions   = ["secretsmanager:GetSecretValue"]
    resources = [aws_secretsmanager_secret.jwt_secret.arn]
  }
}

resource "aws_iam_role_policy" "app_instance_inline" {
  name   = "${local.project_name}-instance-policy"
  role   = aws_iam_role.app_instance.id
  policy = data.aws_iam_policy_document.app_instance_inline.json
}

resource "aws_iam_instance_profile" "app_instance" {
  name = "${local.project_name}-instance-profile"
  role = aws_iam_role.app_instance.name
}

# ---------------------------------------------------------------------------
# Compute — single EC2 instance running backend (systemd) + nginx
# ---------------------------------------------------------------------------
resource "aws_instance" "app" {
  ami                    = data.aws_ami.al2023.id
  instance_type          = var.instance_type
  subnet_id              = aws_subnet.app_public.id
  vpc_security_group_ids = [aws_security_group.app.id]
  iam_instance_profile   = aws_iam_instance_profile.app_instance.name

  # Changing user_data or the AMI replaces the instance so it boots fresh.
  user_data_replace_on_change = true

  metadata_options {
    http_endpoint               = "enabled"
    http_tokens                 = "required"
    http_put_response_hop_limit = 2
  }

  user_data = <<-EOF
    #!/bin/bash
    # Make sure the SSM agent is installed and running first, so deployment can
    # reach the instance (it is absent from the minimal AL2023 image).
    dnf install -y amazon-ssm-agent || true
    systemctl enable amazon-ssm-agent || true
    systemctl restart amazon-ssm-agent || true
    set -e
    dnf install -y nginx
    systemctl enable nginx
    curl -fsSL https://rpm.nodesource.com/setup_20.x | bash -
    dnf install -y nodejs
    systemctl restart amazon-ssm-agent || true
  EOF

  tags = {
    Name    = "${local.project_name}-app"
    Project = "leave-management-system"
  }

  depends_on = [
    aws_route_table_association.app_public,
    aws_iam_role_policy_attachment.ssm_core,
    aws_iam_role_policy.app_instance_inline,
  ]
}

resource "aws_eip" "app" {
  domain = "vpc"

  tags = {
    Name    = "${local.project_name}-eip"
    Project = "leave-management-system"
  }
}

resource "aws_eip_association" "app" {
  instance_id   = aws_instance.app.id
  allocation_id = aws_eip.app.id
}
