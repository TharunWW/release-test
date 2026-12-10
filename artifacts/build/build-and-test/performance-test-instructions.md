# Performance Test Instructions

## Applicability
This is a single-user local app with no stated performance requirements, so a formal load test is not needed. A basic responsiveness check is enough.

## Targets
- List and dashboard pages: under 200 ms at up to 1,000 items.
- Error rate: 0%.

## Quick check
```bash
cd code
python run.py &
for i in $(seq 1 200); do
  curl -s -X POST http://127.0.0.1:5000/api/items -H "Content-Type: application/json" \
    -d "{\"name\":\"Item $i\",\"category\":\"Other\",\"quantity\":1,\"unit\":\"pcs\"}" > /dev/null
done
curl -s -o /dev/null -w "%{time_total}s\n" http://127.0.0.1:5000/
curl -s -o /dev/null -w "%{time_total}s\n" http://127.0.0.1:5000/api/items
kill %1
```
If the targets are missed, check the queries in `app/repository.py` and the sort and filter code in `app/service.py`.
