# AgriConnect | అగ్రికనెక్ట్

AgriConnect is a bilingual English-Telugu farmer support application for farmers, buyers, agriculture officers, and administrators.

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
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=replace_with_a_unique_12_character_password
OPENAI_API_KEY=your_openai_api_key
OPENAI_MODEL=gpt-4o-mini
```

Never commit `backend/.env`.

### 3. Initialize MongoDB

```powershell
npm --prefix backend run init-db
```

The initialization command creates model indexes and preserves the existing state seed as legacy/unverified location records. It does not create district, mandal/taluk, or village records. Admin sign-in uses the private backend `.env` values `ADMIN_EMAIL` and `ADMIN_PASSWORD`, together with the existing active admin document in MongoDB. Admin accounts have no public registration form; keep these values private.

Only when the MongoDB admin document does not exist, run `npm --prefix backend run create-admin` once to provision it. The script refuses to replace an existing account.

Farmers and buyers can register publicly, but new accounts remain pending until an administrator approves them. Administrators create agriculture officer accounts from the admin dashboard; officers do not self-register.

The registration dropdowns load only location records already present in MongoDB. English names and verified Telugu names are stored separately; Telugu falls back to English when an official Telugu name is unavailable. LGD codes and hierarchy codes are supported. Only import them from an authorized LGD dataset; this project does not scrape CAPTCHA-protected LGD pages or use undocumented APIs. The admin JSON import accepts legacy flat rows and normalized LGD records. See [the location API/import documentation](backend/API_DOCUMENTATION.md#location-directory) for the supported fields and parent-code validation. Missing location levels remain empty until real records are imported.

### 4. Run the project

```powershell
npm --prefix backend run dev
npm --prefix frontend start
```

- Frontend: `http://localhost:3000`
- Backend: `http://localhost:5000`
- API health: `http://localhost:5000/test-db`
- Admin login: `http://localhost:3000/admin/login`

Protected API requests use an HttpOnly JWT cookie; frontend code does not store the JWT in local/session storage. The existing login forms are unchanged.

## Public pages

The home page is separate from the service pages. The navigation menu and service directory open:

- `/services` - service directory
- `/marketplace` - public product browsing; buying requires a buyer login
- `/weather` - current weather and a seven-day forecast by coordinates
- `/market` - sample crop market prices
- `/schemes` - government scheme information
- `/delivery` - order and delivery guidance
- `/about` - about AgriConnect

Delivery booking is not integrated, and the market prices are sample information rather than live quotes.

## Farmer tools

The farmer dashboard includes weather conditions, crop recommendations, crop disease demonstration, and the AgriConnect AI assistant. Weather data is fetched from Open-Meteo through the backend. Crop recommendations and disease detection currently include demo behavior and should not be treated as professional agricultural diagnoses.

The AI assistant uses the authenticated backend `POST /api/chat/message` endpoint. Configure `OPENAI_API_KEY` in `backend/.env`; without it, the API returns a clear configuration error rather than a fake answer. The key stays on the server and is never sent to the frontend.

## Marketplace roles

- **Farmers** register for admin approval, submit product listings for officer review, fulfill approved orders, and see order-derived demo earnings.
- **Buyers** browse products, add them to a cart, and place demo orders.
- **Agriculture officers** review pending product listings, respond to crop issue reports, and publish agricultural advisories.
- **Admins** approve farmer/buyer accounts, create officer accounts, and manage user access, product visibility, orders, locations, crop information, market prices, and schemes.

Only approved listings appear in the public marketplace. Existing listings created before review status was added remain visible unless hidden by an admin.

Checkout is a demonstration only. It records a demo-paid order and corresponding farmer earnings; **no actual payment or payout is made**. A payment provider must be integrated and verified before handling real money.

## Team Workflow

1. Create a branch: `git switch -c feature/short-name`
2. Keep changes small and focused.
3. Do not commit `.env`, `node_modules`, or build output.
4. Run builds/tests before opening a pull request.
5. Use the pull request template and ask one teammate to review.

## API

See [backend/API_DOCUMENTATION.md](backend/API_DOCUMENTATION.md).
