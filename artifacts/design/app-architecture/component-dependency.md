# Component Dependencies

| Component | Depends on |
|---|---|
| Web Layer | MemberService, PlanService, CheckInService |
| MemberService | PlanService, Validation, Repository |
| PlanService | Validation, Repository |
| CheckInService | MemberService, Repository |
| Repository | SQLite |

Communication: synchronous in-process calls; no external services.

## Data flow (check-in)
```
Staff -> Web Layer -> CheckInService -> MemberService (status, plan end date)
                                     -> Repository -> SQLite
Web Layer <- result (allowed / warning) <- CheckInService
```
