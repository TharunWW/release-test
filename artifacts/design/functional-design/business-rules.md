# Business Rules

## Validation (BR-V, apply to create and update; all errors collected per field)
- BR-V1: name required after trimming; max 100 chars. "Name is required."
- BR-V2: quantity must be a number >= 0. "Quantity must be a number of 0 or more."
- BR-V3: unit must be in UNITS. "Choose a valid unit."
- BR-V4: category must be in CATEGORIES. "Choose a valid category."
- BR-V5: expiry_date must parse as YYYY-MM-DD. "Enter a valid date."
- BR-V6: notes max 500 chars. Blank notes stored as empty.
- BR-V7: past expiry dates are allowed (users may log already expired food).

## Status (BR-S)
Let d = expiry_date - today (days).
- d < 0 -> expired
- 0 <= d <= 3 -> expiring_soon (an item expiring today is expiring_soon)
- d > 3 -> fresh
Status is computed on every read.

## Listing (BR-L)
- q: case-insensitive substring match on name
- category: exact match; status: exact match on the derived status
- Filters combine with AND.
- sort: name | category | expiry_date. Default expiry_date asc, with id as the tie-breaker. Name sort is case-insensitive.
- Invalid sort, order or status values fall back to defaults. Unknown category returns an empty list.

## Summary (BR-M)
- total = all items; expired = items with status expired; expiring_soon = items with status expiring_soon.

## Operations (BR-O)
- Update replaces all editable fields. created_at and id never change.
- Update or delete of an unknown id raises NotFound (404 in the API, a flash message and redirect in the UI).
- Delete is permanent. The UI asks for confirmation first.
