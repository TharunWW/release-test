# Code Generation Plan - Gym Membership System (single unit)

Stack: Python 3, Flask (server-rendered Jinja templates), SQLite via stdlib sqlite3, pytest. Greenfield, code under `code/`.
Sources: specs.md, app-architecture.md, business-logic-model.md, business-rules.md, domain-entities.md, frontend-components.md. No user stories stage ran; requirements FR-1/FR-2/FR-3 from specs.md are used as the story labels.

## Unit context
- Stories/requirements: FR-1 Member registration; FR-2 Membership plans (incl. assign plan); FR-3 Check-in tracking.
- Dependencies: none external. Entities: Member, Plan, CheckIn (SQLite).
- Layers: Web (routes) -> Services (rules BR-1..BR-10) -> Repository -> SQLite.

## Steps
- [ ] Step 1 - Foundation: project config, DB schema, repository, requirements, .gitignore, with repository unit tests
- [ ] Step 2 - Business logic and web routes: services (validation, plan assignment, check-in rules), Flask routes, with service and route tests
- [ ] Step 3 - Frontend: templates and stylesheet (Bootstrap-based polished layout, empty/error states, status badges, data-testid attributes)
- [ ] Step 4 - Documentation: README, unit summary

## File to User Story Map

| File path | User stories |
|-----------|--------------|
| code/requirements.txt | FR-1; FR-2; FR-3 |
| code/.gitignore | FR-1; FR-2; FR-3 |
| code/pytest.ini | FR-1; FR-2; FR-3 |
| code/run.py | FR-1; FR-2; FR-3 |
| code/README.md | FR-1; FR-2; FR-3 |
| code/src/__init__.py | FR-1; FR-2; FR-3 |
| code/src/db.py | FR-1; FR-2; FR-3 |
| code/src/repository.py | FR-1; FR-2; FR-3 |
| code/src/services.py | FR-1; FR-2; FR-3 |
| code/src/web.py | FR-1; FR-2; FR-3 |
| code/src/static/style.css | FR-1; FR-2; FR-3 |
| code/src/templates/base.html | FR-1; FR-2; FR-3 |
| code/src/templates/members.html | FR-1 |
| code/src/templates/member_form.html | FR-1 |
| code/src/templates/member_detail.html | FR-1; FR-2; FR-3 |
| code/src/templates/plans.html | FR-2 |
| code/src/templates/plan_form.html | FR-2 |
| code/src/templates/checkins.html | FR-3 |
| code/tests/conftest.py | FR-1; FR-2; FR-3 |
| code/tests/test_repository.py | FR-1; FR-2; FR-3 |
| code/tests/test_services.py | FR-1; FR-2; FR-3 |
| code/tests/test_web.py | FR-1; FR-2; FR-3 |
