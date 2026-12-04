# Deployment Profile — Leave Management System (v1)

## Application Summary
- **Backend API**: Node.js/Express, SQLite (file-based), port 5000, serves REST API under `/api/*`
- **Frontend Web App**: React (Vite), built to static assets, served by nginx on port 80
- **Single-server deployment**: both units co-located on one EC2 instance — nginx reverse-proxies `/api/*` to the local Node process and serves the frontend's static build directly, appropriate for this Simple-workflow, single-tenant v1 scope

## Cloud Target
- **Cloud**: AWS
- **Region**: `us-east-1`
- **Account**: `869588908060`

## Infrastructure Shape
| Resource | Choice | Rationale |
|---|---|---|
| Compute | 1x EC2 `t3.micro` | Lowest-cost instance that comfortably runs Node + nginx + SQLite for this scope |
| Networking | Default VPC, new security group | No new VPC needed; avoids extra networking cost/complexity |
| Security group | Inbound HTTP (80) + HTTPS (443, unused for now) from `0.0.0.0/0`; no inbound SSH port open | Public web access only |
| Instance access | AWS SSM Session Manager (no SSH key pair, no port 22 open) | Avoids managing/rotating SSH keys; smaller attack surface |
| Public address | 1x Elastic IP, attached to the instance | Stable address across instance replace/reboot |
| Secrets | AWS Secrets Manager secret holding a Terraform-generated JWT signing secret | Avoids hardcoding/committing the JWT secret |
| Data persistence | SQLite file on the instance's root EBS volume | Matches the approved tech stack (SQLite); acceptable for this scope (single-server, no HA requirement) |
| DNS / TLS | None — plain HTTP via Elastic IP | No domain name was provided for this project; can be added in a later version |

## Estimated Cost
~$8–10/month in `us-east-1` (t3.micro on-demand + EBS + Elastic IP while attached; Secrets Manager secret ~$0.40/month).

## Runtime Configuration Carried From Build
- Backend start command: `npm start` (from `code/backend/package.json`), listens on `PORT` env var (default 5000)
- Frontend build command: `npm run build` (Vite), output in `code/frontend/dist/`
- Backend reads `JWT_SECRET` from environment — will be injected from the Secrets Manager secret at instance boot
- Health/readiness: backend exposes `GET /api/health` (per `build/backend-api/docs/api-documentation.md`)

## Out of Scope for v1
- Custom domain name / TLS certificate
- Auto-scaling / load balancing / multi-AZ
- Managed database (SQLite file is sufficient for this scope)
- Automated backups of the SQLite file (noted as a known gap, not addressed in this version)
