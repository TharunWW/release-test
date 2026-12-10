# Integration Test Instructions

## Purpose
The app is a single unit. Integration here means the layers working together: routes, service, SQLite repository, and the Jinja templates.

## Scenarios
1. **API CRUD through SQLite**: create, read, update and delete an item through `/api/items`. Covered by `tests/test_api.py`.
2. **Validation**: an invalid payload returns 400 with field errors, and nothing is persisted.
3. **Filter, search and summary**: `/api/items?...` and `/api/summary` reflect the stored data and the expiry statuses.
4. **HTML flow**: `GET /` renders the dashboard and empty state, `GET /items/new` renders the form, and a form POST redirects and shows the item.

## Run
```bash
cd code
pytest tests/test_api.py -v
```

## Live smoke test
```bash
python run.py &
curl -s -X POST http://127.0.0.1:5000/api/items -H "Content-Type: application/json" \
  -d '{"name":"Rice","category":"Grains","quantity":2,"unit":"kg"}'
curl -s http://127.0.0.1:5000/api/items
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:5000/
kill %1
```
Expected: the item is created, it appears in the list, and `/` returns 200. Check the category and unit values against `app/service.py` first.

## Cleanup
Delete the local SQLite database file if you want a clean state.
