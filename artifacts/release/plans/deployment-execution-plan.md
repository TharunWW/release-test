# Deployment Execution Plan

**Project**: github relase dev   **Cloud**: Azure   **Region**: westus2   **Deployed**: by hand in Azure Cloud Shell

## Resources to create
| # | Resource | Type (Terraform) | Name | Size / tier | Hosts / purpose |
|---|---|---|---|---|---|
| 1 | Resource group | existing, not created | `WW-AIFirstEngineering-RG` | — | holds everything below |
| 2 | App Service plan | azurerm_service_plan | `asp-github-relase-dev-9829c` | Linux, B1 | compute for the web app |
| 3 | Web app | azurerm_linux_web_app | `app-github-relase-dev-9829c-xxxxx` | Python 3.11 | the gym membership Flask app and its SQLite file |
| 4 | Random suffix | random_string | (none) | 5 chars | makes the web app name globally unique |
| 5 | Flask secret key | random_password | (none) | 48 chars | session signing key, set as an app setting |

Every resource that takes tags gets `Project = "github relase dev"`, `Purpose`, `aidlc_project = 9829c`, `managed_by = "aidlc"`.
`xxxxx` = 5 random lowercase letters/digits, chosen when the resource is created.

## How it is created and deployed
1. You download the approved files from the Release banner (**Download Terraform (zip)**).
2. In Azure Cloud Shell you upload the zip and run `bash run.sh`: it shows what Terraform will create,
   asks you to type **yes**, creates the resources, then deploys the application with `deploy.sh`.
3. You upload `aidlc-results.zip` back to AI-DLC (or paste the results), and the Release chat writes
   the runbook and the summary.

## How the application is deployed
| Component | Code (under `code/`) | Built with | Deployed to | How |
|---|---|---|---|---|
| Gym membership web app | `code/run.py`, `code/src/`, `code/requirements.txt` | Azure builds dependencies (Oryx) | App Service web app | zip deploy of the source (no installed packages); `gunicorn` is added to the deployed copy of `requirements.txt` only, `code/` itself is untouched; start command `gunicorn --bind=0.0.0.0:$PORT --workers 1 run:app` |

## Notes
- SQLite lives in `/home/data/gym.db`, which persists across restarts. One worker is used because SQLite is a single-file database.
- The app has no login (per the specification); anyone with the URL can use it.

## Cost note
About USD 13/month for the B1 plan, billed to your subscription from creation.
