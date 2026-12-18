# Units of Work

## Unit 1: Leave Management App (single unit)
A FastAPI backend with SQLite that also serves the HTML/CSS/JS frontend. Deployed as one process.

### Logical modules
- **auth**: login, password hashing, session and role checks (US-01)
- **leave**: apply, day calculation, overlap check, cancel (US-02, US-06, US-07)
- **approvals**: manager decisions and balance deduction (US-03)
- **balance**: balance computation (US-04)
- **history**: request listing and status filter (US-05)
- **frontend**: static pages with shared design tokens

### Code organization (greenfield)
```
code/
  app/
    main.py
    auth/
    leave/
    approvals/
    db/
    static/
  tests/
  requirements.txt
  README.md
```
