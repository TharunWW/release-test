# Specification: Simple Food Management App

## 1. Overview
A simple, single-user web app for tracking pantry/fridge food inventory: items, quantities and expiry dates.

## 2. Decisions (from clarifying questions)
- Scope: Pantry/fridge inventory tracking (items, quantities, expiry dates)
- Stack: Web app, Python backend with simple web UI
- Storage/users: Single user, local SQLite storage, no login

## 3. Functional Requirements
- FR-1: Add a food item (name, quantity, unit, category, expiry date, optional notes).
- FR-2: List all items, sortable/filterable by name, category and expiry date.
- FR-3: Edit an item, including adjusting its quantity.
- FR-4: Delete an item.
- FR-5: Highlight status: expired, expiring soon (within 3 days), and fresh.
- FR-6: Dashboard summary: total items, expiring-soon count, expired count.
- FR-7: Search items by name.

## 4. Non-Functional Requirements
- NFR-1: Runs locally with a single command; no authentication.
- NFR-2: Data persisted in a local SQLite file.
- NFR-3: Input validation (required name, non-negative quantity, valid date) with clear error messages.
- NFR-4: Polished, responsive UI with deliberate typography, color system, designed empty/error states, and clear primary/destructive actions.
- NFR-5: Basic automated tests for core logic and API.

## 5. Out of Scope
Meal planning, recipes, shopping lists, nutrition tracking, multi-user/login, mobile app, notifications.

## 6. Assumptions
- Python 3 with a lightweight framework (e.g. Flask) and server-rendered templates.
- Single deployable unit.
