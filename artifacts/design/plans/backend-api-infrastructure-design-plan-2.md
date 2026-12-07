# Infrastructure Design Plan — Backend API Unit (Version 2 re-check)

**Scope (v2)**: Combined requirement = v1 Task Manager + per-task feedback (`specs-2.md`, `stories-2.md` US-11..US-13). Infrastructure impact is limited to one new database table (`Feedback`) and cascade behaviour. All v1 shared decisions (Q1–Q5 in `backend-api-infrastructure-design-plan.md`) still apply and are reused, not re-asked.

## Plan Steps
- [x] Step 1: Analyzed `functional-design/*-2.md` and `app-architecture-2.md` for infrastructure impact
- [x] Step 2: Identified touchpoints: new `Feedback` table (unique taskId+userId, FK cascades to Task and User), new routes under existing service. No new compute, queue, storage, network or secret.
- [x] Step 3: Questions — none needed; the v1 answers (managed PaaS, managed Postgres, env vars, direct HTTPS + CORS, minimal monitoring) fully cover the change.
- [x] Step 4: Generate `infrastructure-design-2.md` and `deployment-architecture-2.md`

## Reused Answers
Q1=A, Q2=A, Q3=A, Q4=A, Q5=A (unchanged).
