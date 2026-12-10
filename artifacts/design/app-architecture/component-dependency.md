# Component Dependencies

| Component | Depends on |
|---|---|
| Web Layer | Food Service, Templates |
| Food Service | Repository, Models |
| Repository | Models, sqlite3 |
| App Factory | Web Layer, Repository, Food Service |

Dependencies are one-directional (no cycles).

```
Browser -> Web Layer -> Food Service -> Repository -> SQLite file
              |
          Templates/Static
```

Communication: synchronous in-process calls; the browser uses HTML forms and fetch-free server rendering, plus a JSON API for tests and integration.
