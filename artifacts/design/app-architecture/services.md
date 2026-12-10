# Services

| Service | Responsibility | Orchestration |
|---|---|---|
| MemberService | Member lifecycle and plan assignment | Uses Validation, Repository; reads plan duration via PlanService |
| PlanService | Plan catalogue management | Uses Validation, Repository |
| CheckInService | Check-in recording and history | Reads member and plan end date via MemberService; writes via Repository |

Pattern: thin route handlers call services; services hold logic and call the repository. No cross-service writes except plan assignment (MemberService reads PlanService).
