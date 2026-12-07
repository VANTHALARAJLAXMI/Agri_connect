# Four-Member Integration Guide

Member 5 owns the shared backend, MongoDB database, integration, and final testing.

## Module Ownership

| Work area | Recommended branch | Responsibility |
|---|---|---|
| Authentication and farmer UI | `frontend/auth-farmer` | Login, registration, profile screens |
| Crops and weather UI | `frontend/crops-weather` | Crop list/detail, weather display |
| Market prices UI | `frontend/market-prices` | Market price search and display |
| Government schemes UI | `frontend/schemes` | Scheme list/detail and official links |
| Member 5 integration | `backend/main-integration` | Express routes, MongoDB, CORS, auth, testing |

## Shared API Base URL

```text
http://localhost:5000
```

Before merging frontend modules, verify each API request uses this base URL. Do not add MongoDB credentials to React code.

## MongoDB Setup

1. Create a MongoDB Atlas cluster or use a local MongoDB server.
2. Add the connection string to `backend/.env` as `MONGO_URI`.
3. Start the backend with `npm --prefix backend run dev`.
4. Verify MongoDB at `http://localhost:5000/test-db`.

## API Contract

- Authentication: `/api/auth`
- Crops: `/api/crops`
- Market prices: `/api/market`
- Government schemes: `/api/schemes`
- Weather: `/api/weather`
- Database health: `/test-db`

See [backend/API_DOCUMENTATION.md](backend/API_DOCUMENTATION.md) for request and response details.

## Integration Rules

1. Do not change route URLs or response field names without a pull request.
2. Send JSON with `Content-Type: application/json`.
3. Send protected authentication requests as `Authorization: Bearer <token>`.
4. Keep English and Telugu text synchronized.
5. Define MongoDB data rules in Mongoose models under `backend/models`.
6. Test API routes before connecting a frontend module.
