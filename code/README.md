# Pantry — simple food management app

Flask + SQLite app to track food items, quantities and expiry dates.

## Run
```
pip install -r requirements.txt
python run.py
```
Open http://localhost:5000

## Test
```
pytest
```

## Features
- Add, edit, delete items (name, quantity, unit, category, expiry date, notes)
- Search, filter by category/status, sort
- Expiry status: expired, expiring soon (within 3 days), fresh
- Summary cards; JSON API under `/api/items` and `/api/summary`
