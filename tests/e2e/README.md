# NetWatch E2E Tests

Playwright smoke tests for the NetWatch DSI console.

## Prerequisites

- Python 3.10+
- Playwright installed (`pip install playwright` and `playwright install chromium`)
- NetWatch stack running:

```bash
docker compose up --build
```

## Run

```bash
python tests/e2e/smoke_test.py
```

The test logs in as the seeded admin (`admin@netwatch.local` / `Admin123!`) and verifies the main DSI pages load.