# NetWatch Frontend (DSI)

Minimal React + Vite scaffold for the NetWatch DSI interface.

## Setup

```bash
cd frontend
npm install
npm run dev
```

The frontend expects the backend at `http://localhost:3001/api` by default.
To override, create a `.env` file:

```bash
VITE_API_BASE=http://localhost:3001/api
```

## Pages

- **Dashboard** - status/ticket summary (connect to API).
- **Devices** - asset inventory list.
- **Incidents** - incident ticket list.
- **Login** - JWT login.

This scaffold is DSI-focused. Network monitoring execution remains external.
