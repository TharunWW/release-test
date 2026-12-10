# Components

| Component | Purpose | Responsibilities |
|---|---|---|
| Web Layer (`routes`) | HTTP interface | Render pages, parse forms, return JSON API responses, map errors to messages/status codes |
| Food Service (`service`) | Business logic | Validation, expiry status calculation, dashboard summary, orchestrate repository |
| Repository (`repository`) | Persistence | SQLite CRUD, search, filter and sort queries |
| Models/Schema (`models`) | Data shape | FoodItem dataclass, constants (categories, units, soon-threshold = 3 days) |
| Templates and Static (`templates`, `static`) | UI | Dashboard, item list with filters/search, add/edit form, empty and error states, styling |
| App Factory (`app`) | Wiring | Create Flask app, config (DB path), init DB, register blueprint |

## Interfaces
- Web Layer -> Food Service (Python calls)
- Food Service -> Repository (Python calls)
- Repository -> SQLite file
