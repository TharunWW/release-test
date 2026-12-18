# Frontend Components — Leave Management App

Plain HTML, CSS and vanilla JS served by FastAPI. Tier target: **Simple** (a solid product from an established software company).

## Visual identity
- Personality: calm, clear, friendly.
- Palette: teal primary (e.g. #0F766E, hover #115E59, tint #CCFBF1), warm-tinted neutrals (slate-green greys, background #F5F8F7), semantic success #15803D, warning #B45309, danger #B91C1C, info #0369A1. Not a framework default.
- Type: display face "Plus Jakarta Sans" for headings, "Inter" for text, loaded from Google Fonts with system fallback.
- Scale: 4px spacing base (4/8/12/16/24/32/48); radius 8 (controls), 14 (cards), 999 (chips); soft layered shadows.
- Signature element: a teal gradient header band with a leaf mark and a large remaining-days ring on the dashboard.
- All values live in `tokens.css` as CSS variables; no stray hex values elsewhere. Light theme only.

## App shell
Left sidebar (logo, nav: Dashboard, Apply, My Requests, Approvals for managers), top bar with page title, signed-in user's name and role chip, and sign-out. Collapses to a top bar on narrow screens.

## Pages and components
| Component | State | API |
|---|---|---|
| LoginPage | username, password, error, loading | POST /api/auth/login |
| AppShell | current user, route | GET /api/auth/me |
| Dashboard | balance, recent requests, loading | GET /api/balance, GET /api/leave |
| BalanceRing | allowance, used, remaining | from Dashboard |
| ApplyForm | start, end, reason, computed day preview, field errors, submitting | POST /api/leave |
| RequestsTable | rows, status filter, loading | GET /api/leave?status= |
| StatusChip | status (icon + colour + label) | none |
| ApprovalsList (manager) | pending items, selected item in a side panel | GET /api/approvals/pending, POST /api/approvals/{id}/decision |
| DecisionPanel | comment, submitting | decision endpoint |
| Toast | message, type | none |
| EmptyState | icon, title, text, action | none |
| Skeleton | none | none |

## Interaction and validation
- ApplyForm validates inline: start >= today, end >= start, reason required. Shows a live "N working days" preview. Server errors (409 overlap, 400 balance) appear as a distinct alert above the form.
- Cancel button on pending rows opens a confirm dialog; a toast confirms the result.
- Reject requires a comment; the button stays disabled until filled.
- Approve/Reject use a filled primary vs outlined destructive treatment; Cancel is a secondary outlined button.
- Timestamps shown relative ("2 h ago") with the full date on hover.

## States
Loading uses skeletons; empty states have an icon, explanation and next action (e.g. "No requests yet. Apply for leave"); errors use a bordered, tinted alert with fix guidance. Visible hover, focus and disabled states throughout.

## Role handling
The Approvals nav item and pages appear only for managers; the Apply entry is hidden for the seeded senior manager. A 401 returns the user to login.
