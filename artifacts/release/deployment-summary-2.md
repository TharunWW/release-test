# Deployment Summary — Version 2

**Status:** Live and healthy (release run 47803646739 succeeded).

- **App URL (frontend):** http://task-manager-fe-8695a-q6jrcu.s3-website-us-east-1.amazonaws.com
- **Backend URL:** http://ec2-54-227-106-67.compute-1.amazonaws.com
- **Health check:** http://ec2-54-227-106-67.compute-1.amazonaws.com/health answered HTTP 200 (checked 2026-12-07T10:49:40Z)
- **Backend instance:** i-046895a2e5faa7ea3
- **Region:** AWS us-east-1

## What was deployed
Version 2 code from `code/v2/backend` and `code/v2/frontend`: per-task star rating, admin Feedback tab, and the new `Feedback` table (created by `prisma db push`, additive only).

## Issues fixed during deployment
1. Secrets Manager names still in a deletion window: secrets renamed with the `-r2` suffix and recovery window set to 0.
2. Backend server did not register with Systems Manager: the SSM agent is now installed explicitly, the server waits for its IAM permissions, and it was replaced.
3. `npm ci` failed because no lockfile exists: the deploy script falls back to `npm install` and sets a home and cache folder.

## Not verified
The health check confirms the backend answers. It does not exercise rating or the Feedback tab. The visual check of the new screens and the real-database checks flagged in Verify are still open. Admin and secret values are in Secrets Manager, not in any file.
