output "app_url" {
  description = "Address users open."
  value       = "https://${azurerm_linux_web_app.main.default_hostname}"
}

output "health_check_url" {
  description = "Path the deploy check calls."
  value       = "https://${azurerm_linux_web_app.main.default_hostname}/"
}

output "resource_group_name" {
  value = local.resource_group_name
}

output "web_app_name" {
  value = azurerm_linux_web_app.main.name
}
