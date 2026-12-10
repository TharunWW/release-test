# Business Logic Model

## Flows
1. **Create**: receive input -> validate (BR-V) -> on errors return the field errors; otherwise set created_at, persist and return the item with status.
2. **Update**: find by id (else NotFound) -> validate -> replace fields -> persist -> return the item with status.
3. **Delete**: find by id (else NotFound) -> remove.
4. **Get**: find by id (else NotFound) -> attach status.
5. **List**: read the filtered/sorted rows per BR-L (q, category in SQL; status filter after computing status) -> attach status to each.
6. **Summary**: read all items -> compute status -> count per BR-M.

## compute_status(expiry_date, today)
```
d = (expiry_date - today).days
if d < 0: expired
elif d <= SOON_DAYS: expiring_soon
else: fresh
```
`today` is injectable so tests are deterministic.

## Error handling
- ValidationError carries `errors: {field: message}`. The API returns 400 `{detail, errors}`. The form re-renders with inline errors and keeps the entered values.
- NotFound -> API 404 `{detail}`; UI flashes "Item not found" and redirects to the list.

## UI-level behavior
- After a successful create, edit or delete from the UI, redirect to `/` with a success flash message.
- Quick quantity adjustment is done through Edit (FR-3).
