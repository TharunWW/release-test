output "instance_id" {
  description = "EC2 instance ID running the application"
  value       = aws_instance.app.id
}

output "public_ip" {
  description = "Stable public IP address (Elastic IP) of the application server"
  value       = aws_eip.app.public_ip
}

output "deploy_artifacts_bucket" {
  description = "S3 bucket name the deploy script uploads build artifacts to"
  value       = aws_s3_bucket.deploy_artifacts.bucket
}

output "jwt_secret_arn" {
  description = "ARN of the Secrets Manager secret holding the JWT signing secret"
  value       = aws_secretsmanager_secret.jwt_secret.arn
}

output "security_group_id" {
  description = "Security group ID attached to the application instance"
  value       = aws_security_group.app.id
}

output "iam_instance_profile_name" {
  description = "IAM instance profile name attached to the application instance (used by the deploy script's SSM Run Command)"
  value       = aws_iam_instance_profile.app_instance.name
}

output "app_url" {
  description = "Public URL of the deployed application (nginx on the Elastic IP, serving the frontend and proxying /api)"
  value       = "http://${aws_eip.app.public_ip}"
}

output "health_check_url" {
  description = "URL the release pipeline polls after deployment to confirm the app is answering (backend /health, proxied by nginx)"
  value       = "http://${aws_eip.app.public_ip}/health"
}
