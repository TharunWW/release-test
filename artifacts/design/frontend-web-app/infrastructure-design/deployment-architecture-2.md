# Deployment Architecture — Frontend Web App Unit

**Status**: Version 1 · Companion to `infrastructure-design.md` for this unit.

## Deployment Topology (text diagram)

```
                     Internet (HTTPS)
                            |
                            v
          +--------------------------------------+
          |   Managed PaaS — Frontend Static Site   |
          |   (code/frontend/, React SPA build)      |
          |                                           |
          |   Public URL: https://<frontend>.<paas> |
          |   (this is the live URL given to the    |
          |    user at Release)                      |
          |                                           |
          |   Build-time env: REACT_APP_API_BASE_URL|
          +--------------------+---------------------+
                                |
                                | REST/JSON over HTTPS
                                | (calls REACT_APP_API_BASE_URL)
                                v
          +--------------------------------------+
          |   Backend API Service (see              |
          |   backend-api/infrastructure-design/)   |
          +--------------------------------------+
```

## Deployment Steps (high-level — finalized in Release)
1. Confirm the Backend API unit is already deployed and its public URL is known (per Build/Deploy Order — Backend deploys first).
2. Set `REACT_APP_API_BASE_URL` on the Frontend's static-site build configuration to the Backend API's public URL.
3. Run the production build (`npm run build`) on the platform, producing static assets.
4. Deploy the static assets; the platform assigns the Frontend's public URL.
5. Set `CORS_ORIGIN` on the **Backend API** service (see that unit's deployment steps) to this Frontend's now-known public URL, and redeploy/restart the backend so CORS takes effect.
6. Smoke-test: open the Frontend's public URL, confirm login/register calls reach the Backend successfully (no CORS errors).

## Build/Deploy Order (per `unit-of-work.md`)
This unit is deployed **second**, after the Backend API unit, since its `REACT_APP_API_BASE_URL` depends on the Backend's already-assigned public URL — and the Backend's `CORS_ORIGIN` is finalized only after this unit's URL is, in turn, known (step 5 above closes that loop).

## Environments
- **Local development**: frontend runs on `http://localhost:3000` (CRA/Vite default); `REACT_APP_API_BASE_URL=http://localhost:4000` points at the local backend.
- **Production (Release)**: as described above, with both units' PaaS-assigned public URLs cross-wired via `REACT_APP_API_BASE_URL` and `CORS_ORIGIN`.

## Traceability
- Reflects the approved Q1 (PaaS static hosting), Q3 (env-var config), Q4 (direct HTTPS + CORS) decisions from `backend-api-infrastructure-design-plan.md`, applied to this unit per that plan's scope note.
