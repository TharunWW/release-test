# Infrastructure Design — Frontend Web App Unit

**Status**: Version 1 · Reuses the shared infrastructure decisions from `design/plans/backend-api-infrastructure-design-plan.md` (Q1=A, Q2=A, Q3=A, Q4=A, Q5=A) — this unit's design does not re-ask them, per that plan's scope note.

## 1. Hosting
- **Category**: Static site hosting on the same category of Managed PaaS as the Backend API unit (Q1=A), built from `code/frontend/` as a static React production build (`npm run build` → static `build/`/`dist/` assets served by the platform's static site hosting).
- No server-side rendering or custom Node server is required — this is a pure client-side SPA.
- The platform assigns a public HTTPS URL for the frontend (e.g. `https://task-manager-frontend.<platform-domain>`), which becomes **the live URL delivered to the user at Release**.

## 2. Configuration
Per Q3=A, the only configuration this unit needs is supplied as a build-time/platform environment variable:

| Variable | Purpose | Set where |
|---|---|---|
| `REACT_APP_API_BASE_URL` | Public base URL of the deployed Backend API, consumed by `ApiClient` for all requests | Hosting platform, set once the Backend API's public URL is known (per Build/Deploy Order) |

- A `code/frontend/.env.example` (written in Build) documents this variable with a placeholder/local value, no secrets committed (there are no frontend secrets — the frontend holds no credentials beyond the user's own session token in browser storage).

## 3. Networking
- Per Q4=A, the Frontend calls the Backend's public HTTPS URL directly from the browser — no reverse proxy or API gateway.
- The Backend API's CORS configuration (`CORS_ORIGIN`, set in the Backend API unit's infrastructure, see `backend-api/infrastructure-design/infrastructure-design.md`) must be set to this unit's public URL for requests to succeed in production.
- All traffic is HTTPS-only (platform-terminated TLS, consistent with the Backend API unit).

## 4. Monitoring & Logging
- Per Q5=A, minimal observability: rely on the hosting platform's built-in static-site serving logs. No client-side error tracking/APM service is introduced for this scope.
- Build/deploy failures are visible via the platform's own build log for the static site.

## 5. Scaling & Availability
- Static assets served via the platform's CDN/static hosting are inherently scalable for this scope — no additional configuration needed.

## Traceability
- Derived from `app-architecture.md` (Frontend's `ApiClient`/`AuthContext` depending on a configurable backend base URL) and the shared Q1–Q5 answers in `backend-api-infrastructure-design-plan.md`, applied to the Frontend Web App unit as noted in that plan's scope note.
