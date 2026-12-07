# Domain Entities — Frontend Web App (Version 2)

Client-side view models (shapes received from the Backend API and held in UI state). **[v2]** marks additions.

## Session (AuthContext)
| Field | Type | Notes |
|---|---|---|
| token | string \| null | JWT, attached to every API call |
| user | `{ id, email, role }` \| null | role is `user` or `admin` |
| isAuthenticated | boolean | derived |

## Task (view model)
| Field | Type | Notes |
|---|---|---|
| id | string | |
| title | string | required |
| description | string \| null | optional |
| ownerId, ownerEmail | string | admin All Tasks view only |
| myRating **[v2]** | integer 1–5 \| null | the caller's own rating for this task |

## UserSummary (admin)
`{ id, email, role }`

## MyFeedback **[v2]**
`{ taskId, rating (1–5), updatedAt }` — returned by the rating save; used to update `myRating`.

## FeedbackRow **[v2]** (admin Feedback view, read-only)
| Field | Type |
|---|---|
| id | string |
| taskId, taskTitle | string |
| userId, userEmail | string |
| rating | integer 1–5 |
| createdAt, updatedAt | ISO timestamp |

## UI state (per list/control)
- List state: `{ status: loading | error | ready, items, error }`
- RatingControl state **[v2]**: `{ value (1–5 | null), hover, saving, savedFlash, error }`

## Relationships
- A Session user owns many Tasks; each Task has at most one MyFeedback per caller.
- FeedbackRow references a Task and a User; rows vanish after cascade deletes once lists reload.
