# Deployment Summary

- **Live URL**: http://35.170.206.157
- **Health check**: http://35.170.206.157/health, HTTP 200 (healthy: true, checked 2026-12-04T18:59:56Z)
- **Pipeline run**: 47403135892 (succeeded)
- **Cloud**: AWS us-east-1, EC2 t3.micro behind an Elastic IP

## What was deployed
- Backend (Node/Express/SQLite) running as a systemd service on port 5000. `better-sqlite3` is compiled on the instance.
- Frontend (React/Vite static build) served by nginx, which also reverse-proxies `/api` and `/health` to the backend.
- The JWT secret is read from Secrets Manager at deploy time. Nothing secret is committed.

## Issues resolved during deployment
1. `npm ci` failed because no lockfile exists, so the script uses `npm install`.
2. The SSM agent was missing from the minimal AL2023 AMI. The AMI filter now selects the standard image.
3. The prebuilt `better-sqlite3` binary was incompatible with the instance's glibc. It is now compiled on the instance.
4. The health check now retries and prints diagnostics on failure.

## Notes
- The site is served over HTTP only. Add TLS and a domain before real use.
- The first registered user becomes Admin, so register the admin account promptly.
