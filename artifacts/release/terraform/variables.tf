variable "region" {
  type        = string
  description = "Azure region — set by terraform.tfvars."
}

variable "name_suffix" {
  type        = string
  description = "This project's short id, part of every resource name — set by terraform.tfvars."
}

variable "resource_group_name" {
  type        = string
  description = "Existing resource group to deploy into — set by terraform.tfvars."
}
