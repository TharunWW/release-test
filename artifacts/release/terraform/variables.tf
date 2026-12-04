variable "region" {
  description = "AWS region to deploy into"
  type        = string
}

variable "name_suffix" {
  description = "Unique suffix appended to resource names to avoid collisions (S3 bucket, Secrets Manager secret, etc.)"
  type        = string
}

variable "instance_type" {
  description = "EC2 instance type for the application server"
  type        = string
  default     = "t3.micro"
}
