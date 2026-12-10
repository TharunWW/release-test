output "app_url" {
  description = "Address users open"
  value       = "https://${azurerm_linux_web_app.main.default_hostname}"
}

output "resource_group_name" {
  value = var.resource_group_name
}

output "web_app_name" {
  value = azurerm_linux_web_app.main.name
}
