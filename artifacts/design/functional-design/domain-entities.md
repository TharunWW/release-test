# Domain Entities

## FoodItem
| Field | Type | Rules |
|---|---|---|
| id | integer | system-generated, unique |
| name | text | required, trimmed, 1-100 chars |
| quantity | number | required, >= 0 |
| unit | text | required, one of UNITS |
| category | text | required, one of CATEGORIES |
| expiry_date | date (YYYY-MM-DD) | required, valid calendar date |
| notes | text | optional, max 500 chars |
| created_at | timestamp (ISO 8601) | system-set on creation |
| status | derived | expired / expiring_soon / fresh; never stored |

## Enumerations
- UNITS: pcs, g, kg, ml, l, pack
- CATEGORIES: Dairy, Meat, Seafood, Produce, Bakery, Frozen, Pantry, Beverages, Other
- STATUS: expired, expiring_soon, fresh
- SOON_DAYS = 3

## DashboardSummary (derived)
`{total, expiring_soon, expired}`

## Relationships
None. A single entity, no users.
