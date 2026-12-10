# Deployment Execution Plan

**Project**: Food Management App   **Cloud**: Azure   **Region**: westus2   **Deployment**: by hand in Azure Cloud Shell

## Resources to create
| # | Resource | Type (Terraform) | Name | Size / tier | Hosts / purpose |
|---|---|---|---|---|---|
| 1 | Resource group | (existing, not created) | `WW-AIFirstEngineering-RG` | n/a | holds everything below |
| 2 | Random suffix | random_string | n/a | n/a | makes the web app name globally unique |
| 3 | App secret | random_password | n/a | n/a | Flask `SECRET_KEY` |
| 4 | App Service plan | azurerm_service_plan | `asp-food-<suffix>` | B1, Linux | runs the web app |
| 5 | Web app | azurerm_linux_web_app | `app-food-<suffix>-<random>` | Python 3.11 | the Food Management app (UI and API) |

## How it is created and deployed
1. You download the approved files from the Release banner (**Download Terraform (zip)**).
2. In Azure Cloud Shell you upload the zip and run `bash run.sh`: it shows what Terraform will create, asks you to type **yes**, creates the resources, then deploys the application with `deploy.sh`.
3. You upload `aidlc-results.zip` back to AI-DLC (or paste the results), and the Release chat writes the runbook and the summary.

## How the application is deployed
| Component | Code (under `code/`) | Built with | Deployed to | How |
|---|---|---|---|---|
| Food app (Flask) | `code/app/`, `code/run.py`, `code/requirements.txt` | Azure installs the dependencies (`requirements.txt`, plus `gunicorn` added in the staged copy) | Web app `app-food-...` | zip deploy; start command `gunicorn --bind=0.0.0.0:$PORT --workers=1 run:app` |

## Notes
- Data is stored in a SQLite file on the web app's persistent `/home` folder, so it survives restarts and redeploys. Removing the web app deletes it.
- No role assignments or subscription-level resources are created (Contributor on the resource group is enough).

## Cost note
About USD 13 per month for the B1 plan, billed to your subscription from creation.
