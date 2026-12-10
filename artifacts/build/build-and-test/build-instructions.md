# Build Instructions

## Prerequisites
- **Runtime**: Python 3.10+
- **Dependencies**: Flask>=3.0,<4.0 and pytest>=8.0 (see `code/requirements.txt`)
- **Environment variables** (optional): `PORT` (default 5000), `FLASK_DEBUG=1`
- **System**: any OS, under 100 MB disk. SQLite is in the Python stdlib, so no database server is needed.

## Build Steps

### 1. Install dependencies
```bash
cd code
python -m venv .venv
source .venv/bin/activate        # Windows: .venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Configure environment
No configuration is required. The SQLite file is created on first start.

### 3. Compile check (no build step for Python)
```bash
python -m compileall -q app run.py tests
```

### 4. Start the app and exercise it
```bash
python run.py        # http://127.0.0.1:5000
```
In a second shell, exercise a real write and a real read through the database:
```bash
curl -s -X POST http://127.0.0.1:5000/api/items -H "Content-Type: application/json" \
  -d '{"name":"Milk","category":"Dairy","quantity":1,"unit":"l","expiry_date":"2030-01-01"}'
curl -s http://127.0.0.1:5000/api/items
curl -s http://127.0.0.1:5000/api/summary
curl -s -o /dev/null -w "%{http_code}\n" http://127.0.0.1:5000/
```
Check that the POST returns the created item, that the list contains it, and that `/` returns 200.
Check the field names and category and unit values against `app/service.py` before running.

### 5. Verify build success
- **Expected**: compileall exits 0, the server boots without a traceback, and the calls above succeed.
- **Artifacts**: none. The SQLite database file is created at runtime.

## Troubleshooting
- **ModuleNotFoundError: flask**: the virtualenv is not active or dependencies are not installed. Rerun step 1.
- **Port already in use**: set `PORT=5001`.
- **Validation 400 on POST**: the payload does not match the allowed categories or units. See `app/service.py`.
