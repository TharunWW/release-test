# Release Summary: Food Management App (Version 1)

## Result
**Deployed and healthy.** The app is live at **https://app-food-15822-uzj2w.azurewebsites.net** and answered HTTP 200 on the health check (run status `ok`).

## What the run did
- **Terraform plan and apply:** 4 resources added, 0 changed, 0 destroyed, in westus2, in the existing resource group `WW-AIFirstEngineering-RG`.
  - App Service plan `asp-food-15822` (Linux, B1)
  - Linux web app `app-food-15822-uzj2w` (Python 3.11, HTTPS only)
  - Two Terraform helper resources (random secret key and name suffix)
- **Application deploy:** zip deploy of the app. Attempt 1 failed with HTTP 502 from Kudu; run.sh retried and attempt 2 succeeded.
- **Health check:** HTTP 503 and no response during start-up, then HTTP 200 on the 5th check.

## Test evidence
Final Verification ran before release: 11 of 11 tests passed, compile check passed, line coverage 83.3%. The HTML routes were untested there. The live site was checked only by the HTTP 200 on `/`. The add, edit, delete and filter flows have not been exercised on the deployed app.

## Notes
- Estimated cost is about USD 13 per month for the B1 plan.
- Data is in local SQLite on the web app (single instance, may not survive redeploys).
- No credentials are stored in any file. Terraform state is in a storage account in the same resource group.

See `runbooks/deployment-runbook.md` for operations commands.
