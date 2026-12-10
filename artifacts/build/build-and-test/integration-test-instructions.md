# Integration Test Instructions

Single unit; the route tests in `tests/test_web.py` drive web -> services -> repository -> real SQLite (temp file).

Manual end-to-end: start the app, create a plan, register a member, check in (expect "no membership plan" error), assign the plan, check in (expect success), deactivate the member and confirm check-in is refused while history remains at `/checkins`.
