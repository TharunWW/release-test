# Leave Desk

Employee leave management. This increment: US-02 Apply for leave.

## Setup
```
cd code
pip install -r requirements.txt
npm install
```

## Run
```
cd code
uvicorn app.main:app --reload --port 8000
```
Open http://localhost:8000. A demo user is seeded with bearer token `demo-token` (20-day allowance). The page and API share one origin, so no proxy is needed.

## Test
```
cd code
pytest tests
npm test
```
