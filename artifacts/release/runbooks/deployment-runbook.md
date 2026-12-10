# Deployment Runbook: Food Management App

## Live application
- **URL:** https://app-food-15822-uzj2w.azurewebsites.net
- **Health check:** https://app-food-15822-uzj2w.azurewebsites.net/ (expects HTTP 200)

## What is deployed (from the run's Terraform outputs)
| Resource | Name | Notes |
|---|---|---|
| Resource group | WW-AIFirstEngineering-RG | Existing, not created by this release |
| App Service plan | asp-food-15822 | Linux, B1, westus2 |
| Linux web app | app-food-15822-uzj2w | Python 3.11, HTTPS only, TLS 1.2 minimum, always on |
| random_password.secret_key / random_string.web | n/a | Terraform helpers (app secret key, name suffix) |

Start command: `gunicorn --bind=0.0.0.0:$PORT --workers=1 run:app`. The App Service health check path is `/`.

Terraform state is held in the storage account `aidlctf15822daf7e10b5713` (container `tfstate`, blob `15822.tfstate`) in the same resource group.

## Redeploy / update
1. Download the latest approved Terraform zip from the Release banner.
2. Upload it to Azure Cloud Shell, unzip it and run `bash run.sh`.
3. Confirm the output ends with a healthy HTTP 200, then upload the results.

## Operations
- Deployment logs: `az webapp log deployment show -n app-food-15822-uzj2w -g WW-AIFirstEngineering-RG`
- Runtime logs: `az webapp log tail -n app-food-15822-uzj2w -g WW-AIFirstEngineering-RG`
- Instance status: `az webapp troubleshoot status --name app-food-15822-uzj2w --resource-group WW-AIFirstEngineering-RG`
- Restart: `az webapp restart -n app-food-15822-uzj2w -g WW-AIFirstEngineering-RG`

## Known behaviour
- The first zip deploy attempt returned HTTP 502 from Kudu. run.sh retried automatically and the second attempt succeeded. After deploy the site answered 503 and then no response while it started, and returned HTTP 200 on the 5th check (about 50 s). Expect a short warm-up after each deploy.
- Data is stored in local SQLite on the web app. Treat it as single-instance and not durable across redeploys or plan changes unless the database path is on persistent storage. Back it up before redeploying if the data matters.

## Teardown
Delete only this release's resources, not the resource group (it is shared):
`az webapp delete -n app-food-15822-uzj2w -g WW-AIFirstEngineering-RG` then `az appservice plan delete -n asp-food-15822 -g WW-AIFirstEngineering-RG`.
Plan cost is about USD 13 per month while it exists.
