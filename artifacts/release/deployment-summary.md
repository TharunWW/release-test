# Deployment Summary

- **Live URL:** https://app-food-15822-uzj2w.azurewebsites.net
- **Health check:** GET / returned HTTP 200 (status=ok)
- **Cloud / region:** Azure, westus2
- **Resource group:** WW-AIFirstEngineering-RG (existing, not created)
- **Web app:** app-food-15822-uzj2w (Linux App Service, plan asp-food-15822)
- **Deployed by:** run.sh in Azure Cloud Shell (Terraform apply, then deploy.sh)

## Notes
- The first deploy attempt returned HTTP 502; run.sh retried and the second attempt succeeded.
- Only the home page was checked on the live site. Add, edit, delete and filter were not exercised there.
- Items are stored in local SQLite on the web app and may not survive redeploys.
