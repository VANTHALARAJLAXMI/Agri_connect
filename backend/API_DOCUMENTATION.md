# AgriConnect – Backend API Documentation

## 1. Backend Information

**Project:** AgriConnect  
**Backend:** Node.js + Express.js  
**Database:** MongoDB Atlas  
**ODM:** Mongoose  
**API Testing:** Postman  
**Local Base URL:** `http://localhost:5000`

All frontend modules should communicate with the backend using HTTP requests. The React frontend must not connect directly to MongoDB.

## 2. Authentication APIs

### Register Farmer

- Method: `POST`
- Endpoint: `/api/auth/register`
- Full URL: `http://localhost:5000/api/auth/register`
- Authentication: Not required

Request body:

```json
{
  "name": "Test Farmer",
  "email": "farmer@example.com",
  "password": "Farmer@123",
  "phone": "9876543210",
  "role": "farmer",
  "locationDetails": {
    "state": "Andhra Pradesh",
    "district": "Example district",
    "subdistrict": "Example mandal",
    "village": "Example village"
  }
}
```

Expected result: Registration confirmation and safe farmer details. New accounts
remain pending until an administrator activates them; no JWT is issued before approval.

### Login Farmer

- Method: `POST`
- Endpoint: `/api/auth/login`
- Full URL: `http://localhost:5000/api/auth/login`
- Authentication: Not required

Request body:

```json
{
  "email": "farmer@example.com",
  "password": "Farmer@123"
}
```

Expected result: Login confirmation and safe user details. The backend sets the JWT
in an `HttpOnly` cookie; the JWT is not returned in JSON. Development uses
`SameSite=Lax`; production uses `SameSite=None; Secure` for separately hosted
frontend/backend origins and validates the configured frontend origin on writes.

### Get Farmer Profile

- Method: `GET`
- Endpoint: `/api/auth/profile`
- Full URL: `http://localhost:5000/api/auth/profile`
- Authentication: Required

Header:

```text
Cookie: agri_session=<JWT>
```

Expected result: Authenticated farmer profile. Password is excluded.

### Logout

- Method: `POST`
- Endpoint: `/api/auth/logout`
- Authentication: Not required; expires the authentication cookie

The browser must make this request with `credentials: "include"`.

## 3. Crop APIs

### Get All Crops

- Method: `GET`
- Endpoint: `/api/crops`
- Authentication: Not currently required

### Get Crop by ID

- Method: `GET`
- Endpoint: `/api/crops/:id`
- Example: `/api/crops/REPLACE_WITH_CROP_ID`

### Add Crop

- Method: `POST`
- Endpoint: `/api/crops`

Request body:

```json
{
  "cropName": "Paddy",
  "soilType": "Clay soil",
  "season": "Kharif",
  "description": "Sample crop information",
  "suitableLocations": ["Paderu", "Araku"]
}
```

## 4. Market Price APIs

### Get All Market Prices

- Method: `GET`
- Endpoint: `/api/market`

### Get Prices by Crop

- Method: `GET`
- Endpoint: `/api/market/crop/:cropName`
- Example: `/api/market/crop/Paddy`

### Add Market Price

- Method: `POST`
- Endpoint: `/api/market`

Request body:

```json
{
  "cropName": "Paddy",
  "marketName": "Paderu Market",
  "price": 2500,
  "unit": "quintal"
}
```

**Note:** Sample prices entered for testing are not verified live market prices. The frontend should not label them as real-time prices unless a trusted live source is integrated.

## 5. Government Scheme APIs

### Get All Schemes

- Method: `GET`
- Endpoint: `/api/schemes`

### Get Scheme by ID

- Method: `GET`
- Endpoint: `/api/schemes/:id`

### Add Scheme

- Method: `POST`
- Endpoint: `/api/schemes`

Request body:

```json
{
  "schemeName": "PM-KISAN",
  "description": "Financial support scheme for eligible farmer families.",
  "eligibility": "Subject to current official scheme rules.",
  "benefits": "Financial assistance as per current scheme guidelines.",
  "applicationLink": "https://pmkisan.gov.in/"
}
```

**Note:** Verify scheme eligibility and benefits using official government sources before displaying them as definitive information.

## 6. Weather API

### Get Current Weather and Seven-Day Forecast

- Method: `GET`
- Endpoint: `/api/weather`
- Authentication: Not currently required

Example:

`http://localhost:5000/api/weather?latitude=17.385&longitude=78.4867`

Query parameters:

| Parameter | Description |
|---|---|
| latitude | Location latitude |
| longitude | Location longitude |

Expected response includes:

- Location coordinates and timezone
- Current temperature
- Relative humidity
- Apparent temperature
- Rainfall and precipitation
- Wind speed
- Seven-day weather forecast
- Daily maximum and minimum temperatures
- Precipitation probability

Weather data is retrieved from Open-Meteo.

## 7. Important Frontend Integration Notes

1. Use the backend base URL when making API requests.
2. Use Axios or Fetch to communicate with Express.
3. Send JSON request bodies with the appropriate `Content-Type: application/json` header.
4. Use `fetch` with `credentials: "include"`; the backend-managed `HttpOnly` cookie
   authenticates protected requests. Do not copy the JWT into web storage.
5. Do not expose MongoDB credentials, admin credentials, or JWT secrets in frontend code.
6. During local development, `localhost` works only on the computer running the backend. Teammates on other computers need an accessible backend URL.
7. The current crop, market and scheme POST routes are not protected by role-based authorization. Restrict write access before production deployment.
8. Sample crop, market and scheme records must be verified before being treated as authoritative farmer guidance.

## 8. API Summary

| Module | Method | Endpoint |
|---|---|---|
| Register | POST | `/api/auth/register` |
| Login | POST | `/api/auth/login` |
| Admin login | POST | `/api/auth/admin/login` |
| Officer login | POST | `/api/auth/officer/login` |
| Logout | POST | `/api/auth/logout` |
| Farmer profile | GET | `/api/auth/profile` |
| All crops | GET | `/api/crops` |
| Crop by ID | GET | `/api/crops/:id` |
| Add crop | POST | `/api/crops` |
| All market prices | GET | `/api/market` |
| Prices by crop | GET | `/api/market/crop/:cropName` |
| Add market price | POST | `/api/market` |
| All schemes | GET | `/api/schemes` |
| Scheme by ID | GET | `/api/schemes/:id` |
| Add scheme | POST | `/api/schemes` |
| Weather | GET | `/api/weather` |
| AI chat | POST | `/api/chat/message` |

**Backend developer:** Member 5 – Backend and Database

## 9. Accounts, Marketplace, and Admin APIs

Protected routes use the `agri_session` HttpOnly cookie. The backend also accepts
Bearer JWTs for existing API clients. Cookie-authenticated write requests must use
the configured `CLIENT_URL` origin.

| Role | Method | Endpoint | Purpose |
|---|---|---|---|
| Public | GET | `/api/locations?level=state` | List available states |
| Public | GET | `/api/locations?level=district&state=...` or `stateCode=...` | List a state's available districts |
| Public | GET | `/api/locations?level=subdistrict&state=...&district=...` or `districtCode=...` | List mandals/taluks |
| Public | GET | `/api/locations?level=village&district=...&subdistrict=...` or `subdistrictCode=...` | List villages; supports `page`, `limit` (max 1,000), and `q` |
| Farmer/Buyer | POST | `/api/auth/register` | Register a regular account; `role` must be `farmer` or `buyer` |
| Public | POST | `/api/auth/admin/login` | Sign in to an already provisioned admin account |
| Farmer | GET/POST | `/api/products/mine`, `/api/products` | List or create own product listings |
| Farmer | PATCH/DELETE | `/api/products/:id` | Update or hide own product |
| Public | GET | `/api/products` | Browse active products |
| Buyer | POST | `/api/orders` | Place one demo-paid product order |
| Farmer/Buyer | GET | `/api/orders` | List orders for the signed-in role |
| Farmer | PATCH | `/api/orders/:id/status` | Mark seller order processing/completed |
| Farmer | GET | `/api/orders/earnings` | Return demo earnings from non-cancelled orders |
| Admin | GET | `/api/admin/summary`, `/users`, `/products`, `/orders`, `/content` | View/manage site records |
| Admin | PATCH | `/api/admin/users/:id/status` | Suspend/reactivate a farmer or buyer |
| Admin | POST | `/api/locations`, `/api/locations/import` | Add or bulk-import location levels |
| Admin | POST/PATCH/DELETE | `/api/market`, `/api/market/:id` | Manage market prices |
| Admin | POST/PATCH/DELETE | `/api/schemes`, `/api/schemes/:id` | Manage government scheme records |
| Admin | POST/DELETE | `/api/admin/crops`, `/api/admin/crops/:id` | Manage crop reference content |

### Admin provisioning

Admin sign-in uses `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the private backend
`.env`. The backend compares the configured password securely (bcrypt if the env
value is a bcrypt hash, otherwise constant-time comparison), then requires the
matching active admin document in MongoDB to issue a JWT. There is deliberately no
admin registration endpoint.

`npm --prefix backend run create-admin` is an initial provisioning command only.
It hashes `ADMIN_PASSWORD` into a MongoDB admin document and refuses to replace
an existing account. Do not run it when an admin record already exists.

### Demo checkout warning

Buyer checkout marks an order as `demo_paid` so the order and farmer dashboard flow can be tested. No payment gateway is connected, and these values are not real funds or withdrawable earnings. Do not use demo checkout for real commerce.

### Location directory

Location records are stored in the `locations` collection. Newly inserted state
seed entries are marked `legacy`; initialization does not rewrite existing
records. State entries without LGD codes remain legacy/unverified unless matched
to an authorized dataset. No districts, subdistricts, or villages are generated
by initialization.

The public location API returns English `name`, optional `nameTe`, `lgdCode`,
parent LGD codes, `source`, `lastSyncedAt`, and hierarchy labels. Telugu displays
use `nameTe` when present and otherwise fall back to the English name. Parent LGD
codes take precedence in filters when supplied; the existing name-based query
parameters remain supported for legacy records. Village results are paginated.

The official LGD public pages reviewed do not establish a documented public API
or an unrestricted bulk download for the full hierarchy. Do not scrape
CAPTCHA-protected pages or rely on undocumented endpoints. An administrator may
import verified records from an authorized dataset using the existing JSON import
control, after converting the source into normalized records with:

- `level`: `state`, `district`, `subdistrict`, or `village`
- `lgdCode`: official LGD code, preserved as a string
- `name`: official English name
- `nameTe`: verified Telugu name when supplied; omit when unavailable
- `parentLgdCode`: required for every non-state record
- `isActive`: optional boolean from the trusted source

The importer resolves and validates each parent code, sorts records by hierarchy
level, enriches matching legacy records instead of inserting a duplicate, and
sets `source` to `LGD` plus `lastSyncedAt` to the import time. Uploads are sent in
small batches; parent records must already be in MongoDB or be included in the
dataset. Legacy flat JSON rows (`state`, `district`, `subdistrict`, `village`)
remain supported and are not marked as LGD data. The normalized shape is an
AgriConnect import contract, not a claim about LGD's native export format.

## 10. Account approvals and agriculture officers

Public registration accepts only `farmer` and `buyer`; newly registered accounts have `pending` status and cannot sign in until an administrator approves them. Admins can activate or suspend those accounts in the dashboard. Admin and agriculture-officer accounts cannot self-register.

Administrators create officer accounts with `POST /api/admin/officers` (protected by an admin token). Officer passwords must be at least 12 characters. Officers sign in through `POST /api/auth/officer/login` and use the `/officer` dashboard.

| Role | Method | Endpoint | Purpose |
|---|---|---|---|
| Admin | POST | `/api/admin/officers` | Create an agriculture-officer account |
| Officer | GET | `/api/officer/summary` | Officer workload counts |
| Officer | GET | `/api/officer/products` | List pending farmer products |
| Officer | PATCH | `/api/officer/products/:id/review` | Approve or reject a listing; accepts `reviewStatus` (`approved` or `rejected`) and optional `reviewNote` |
| Farmer | POST | `/api/reports` | Submit a crop issue report with severity |
| Farmer | GET | `/api/reports/mine` | View own crop reports and officer responses |
| Officer | GET | `/api/officer/reports` | Review unresolved crop reports, including serious reports |
| Officer | PATCH | `/api/officer/reports/:id` | Update report status and provide farmer guidance |
| Public | GET | `/api/advisories` | Read published agricultural advisories |
| Officer | POST | `/api/advisories` | Publish an advisory with a title, guidance body, and optional crop name |

New product listings are pending until an officer approves them. Listings created before this review workflow existed, with no `reviewStatus` field, remain available for compatibility. Agriculture officers can review all pending listings and reports; assignment by district is not currently implemented.

Creating a product uses `multipart/form-data` with an `image` file field. A
photo is required for new listings and may be replaced when editing. Accept
JPEG, PNG, or WebP images up to 5 MB; uploaded files are served from
`/uploads/products/`. The backend stores the relative image path on the product,
and public product responses include that `image` path for marketplace display.
The upload route permits cross-origin browser embedding so a frontend running
on a different local port can display public product photos; other API routes
retain Helmet's default resource policy.

## 11. AI Chat API

### Send a farming question

- Method: `POST`
- Endpoint: `/api/chat/message`
- Authentication: Required; active farmers only
- Provider: OpenAI Chat Completions

The backend reads `OPENAI_API_KEY` from `backend/.env`. `OPENAI_MODEL` is
optional and defaults to `gpt-4o-mini`. AI credentials are never sent to the
frontend. If the key is missing, the endpoint responds with HTTP 503 rather
than returning a generated or placeholder answer.

Before each AI request, the backend supplies recent AgriConnect market-price
records, schemes, crop reference entries, published advisories, and weather
data resolved from the farmer's registered location. Answers must be grounded
in these website records; missing or unavailable data is reported as
unavailable instead of being invented. The provider receives those records
and weather measurements, but not the farmer's email, registered place name,
or coordinates.

Request body:

```json
{
  "message": "How can I improve my crop yield?",
  "userId": "logged-in-user-id"
}
```

For text-only questions, send JSON as shown. To include a leaf photo, send
`multipart/form-data` with these fields:

| Field | Required | Description |
|---|---|---|
| `message` | No, if a photo is attached | Farmer's question or context |
| `userId` | Yes | Must match the authenticated user's ID |
| `history` | No | JSON-encoded array of recent `{ "role": "user|model|assistant", "text": "..." }` messages |
| `image` | No | One JPEG, PNG, or WebP leaf photo, up to 5 MB |

Photos are held in memory for the request only and sent to OpenAI for image
analysis; they are not saved to disk or MongoDB. Image analysis requires an
OpenAI model that supports image input (`gpt-4o-mini` by default). The assistant
can describe visible symptoms and possible causes, but its response is not a
definitive diagnosis; farmers should confirm uncertain cases with a local
agricultural expert.

The server bounds the history size before sending it to the provider.
`multipart/form-data` upload failures return HTTP 413 for a photo over 5 MB and
HTTP 415 for an unsupported image type. The chatbot's “Clear chat” action clears
the current in-memory conversation and any selected photo in the browser; this
chat endpoint does not persist conversation history on the server.

The web chat may use browser speech recognition to convert microphone input to
text and browser speech synthesis to read AI replies aloud. Only the recognized
text is sent to this API; microphone audio is not uploaded. Availability and
language quality depend on the browser, device, and microphone permission.

Successful response:

```json
{
  "success": true,
  "reply": "I found these relevant AgriConnect records..."
}
```

Invalid requests return HTTP 400, unauthenticated requests return HTTP 401,
non-farmer or mismatched-user requests return HTTP 403, oversized photos return
HTTP 413, and unsupported photo types return HTTP 415. Missing provider
configuration returns HTTP 503, invalid provider credentials return a safe
HTTP 502, rate limits return HTTP 429, exhausted provider quota or unavailable
models return HTTP 503, upstream/network errors return HTTP 502, and provider
timeouts return HTTP 504. Error responses never include credentials. Backend
logs include only safe provider status/code/type/request ID diagnostics, not
the API key or the farmer's chat message.