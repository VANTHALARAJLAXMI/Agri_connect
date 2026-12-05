# AgriConnect | అగ్రికనెక్ట్

AgriConnect is a bilingual English-Telugu farmer support application for crops, market prices, government schemes, weather, and farmer accounts.

అగ్రికనెక్ట్ అనేది పంటలు, మార్కెట్ ధరలు, ప్రభుత్వ పథకాలు, వాతావరణ సమాచారం మరియు రైతు ఖాతాల కోసం రూపొందించిన ఇంగ్లీష్-తెలుగు రైతు సహాయ అనువర్తనం.

## Project Structure

- `frontend/` - React user interface
- `backend/` - Express API and MongoDB integration
- `backend/routes/` - API routes
- `backend/models/` - Mongoose models
- `backend/middleware/` - Authentication middleware
- `backend/config/` - Database and initialization configuration

## Quick Start

### 1. Install dependencies

```powershell
npm --prefix backend install
npm --prefix frontend install
```

### 2. Configure the backend

Copy `backend/.env.example` to `backend/.env`, then set:

```text
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/agriconnect
JWT_SECRET=your_secret_key
CLIENT_URL=http://localhost:3000
```

Never commit `backend/.env`.

### 3. Run the project

```powershell
npm --prefix backend run dev
npm --prefix frontend start
```

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`
- API health: `http://localhost:5000/test-db`

## Team Workflow

1. Create a branch: `git switch -c feature/short-name`
2. Keep changes small and focused.
3. Do not commit `.env`, `node_modules`, or build output.
4. Run builds/tests before opening a pull request.
5. Use the pull request template and ask one teammate to review.

## API

See [backend/API_DOCUMENTATION.md](backend/API_DOCUMENTATION.md).

