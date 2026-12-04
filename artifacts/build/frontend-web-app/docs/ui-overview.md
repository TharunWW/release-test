# Frontend Web App — UI Overview

Applies the Enterprise UI Baseline via Tailwind CSS design tokens defined in
`code/frontend/tailwind.config.js`: a `brand` accent scale, a `neutral` scale for
text/backgrounds/borders, and semantic `success`/`warning`/`danger`/`info` colors; a
deliberate type scale (`xs` → `2xl`); a card/shadow system (`shadow-card`,
`shadow-card-hover`) for visual depth/hierarchy.

## Screens

### Login (`/login`)
Centered card layout, email/password fields with labels, primary "Log in" button
(filled, brand color), secondary link to Register. Invalid credentials show a
visually distinct error banner (icon + red-tinted background), never bare red text.

### Register (`/register`)
Same layout language as Login for consistency. Duplicate-email and validation errors
from the backend are surfaced verbatim in the same `ErrorBanner` component.

### My Tasks dashboard (`/`)
Two-section layout: a task form card (create/edit, reused for both via a `key` reset)
above a task list. Each task renders as a card with a hover-elevation transition.
**Empty state**: a dashed-border panel with an icon, "No tasks yet" heading, and
guidance copy — not a blank list. **Loading state**: a spinner with label, not a flash
of blank content. Delete is gated behind a `ConfirmDialog` modal.

### Admin Panel (`/admin`, `admin` role only)
Tabbed layout ("Users" / "All Tasks") inside the same page, avoiding two separate
routes for a Simple-scope admin view. The Users tab renders a table with an inline
role `<select>` per user (a visible, immediate way to change role — US-09) and a
destructive "Delete" action gated behind `ConfirmDialog`. The current admin's own row
is marked "You". The All Tasks tab lists every task system-wide, each tagged with its
owner's email via a colored `info` badge, satisfying US-08's "see all tasks" requirement
without hiding ownership.

## Interactive & Feedback States

| State | Treatment |
|---|---|
| Hover/focus on buttons/inputs | Color shift + visible focus ring (`focus-visible:ring-2`) |
| Disabled (submitting) | Reduced opacity, `cursor-not-allowed`, button label changes to a progress verb ("Saving…", "Logging in…") |
| Empty list | `EmptyState` component — icon + heading + guidance text |
| Loading | `Spinner` component — animated icon + label |
| Error | `ErrorBanner` — icon + colored background + message, used for every API-origin or validation error |
| Destructive action | `ConfirmDialog` modal — never deletes on a single click |

## Visual Hierarchy

Primary actions (`btn-primary` — filled brand color) are visually distinct from
secondary actions (`btn-secondary` — outlined/neutral) and destructive actions
(`btn-danger` — outlined danger color), so a user never mistakes a save for a delete.
