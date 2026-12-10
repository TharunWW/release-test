# Frontend Components (server-rendered Jinja templates)

## Styling approach
Custom `style.css` design system with CSS variables and no external framework, plus an inline SVG icon set. The system-font stack has a type scale of 12/14/16/20/28px. The palette is a green primary accent (#2f855a), a slate neutral scale, and semantic colors: red = expired, amber = expiring soon, green = fresh. It uses an 8px spacing grid and card elevation. Buttons come in three kinds: filled primary, outlined secondary and red destructive. Hover, focus and disabled states are visible, and the layout is responsive.

## Components
- **base.html**: header with app name and "Add item" primary button, flash message area (success/error), content block.
- **index.html**
  - Summary cards: Total, Expiring soon (amber), Expired (red).
  - Filter bar: search input (q), category select, status select, sort select, order toggle, Apply/Reset. It is a GET form, so state lives in the URL.
  - Items table: name (with notes hint), quantity + unit, category, expiry date, status badge, Edit and Delete actions. Delete is a POST form with a confirm() prompt. Rows are stacked as cards on narrow screens.
  - Empty states: "No items yet" with an Add item call to action; "No matches" with a Reset filters link.
- **form.html**: shared add/edit form with fields name, quantity, unit, category, expiry date and notes. Inline error text under each field, values preserved on error, Save (primary) and Cancel (secondary).

## Data and API integration
Pages use the server-side routes (`GET /`, `GET /items/new`, `POST /items`, `GET /items/<id>/edit`, `POST /items/<id>`, `POST /items/<id>/delete`) directly. The JSON `/api/items` endpoints are used by tests and external clients, not by the pages.

## Validation (UI)
The same rules as BR-V are enforced server-side. HTML attributes (required, min=0, type=date) give instant hints.
