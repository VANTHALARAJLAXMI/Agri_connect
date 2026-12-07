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
  "location": "Paderu"
}
```

Expected result: Farmer registration confirmation, JWT token and farmer details.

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

Expected result: Login confirmation, JWT token and farmer details.

### Get Farmer Profile

- Method: `GET`
- Endpoint: `/api/auth/profile`
- Full URL: `http://localhost:5000/api/auth/profile`
- Authentication: Required

Header:

```text
Authorization: Bearer YOUR_JWT_TOKEN
```

Expected result: Authenticated farmer profile. Password is excluded.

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
4. Store the login token securely and send it as a Bearer token for protected routes.
5. Do not expose MongoDB credentials or JWT secrets in frontend code.
6. During local development, `localhost` works only on the computer running the backend. Teammates on other computers need an accessible backend URL.
7. The current crop, market and scheme POST routes are not protected by role-based authorization. Restrict write access before production deployment.
8. Sample crop, market and scheme records must be verified before being treated as authoritative farmer guidance.

## 8. API Summary

| Module | Method | Endpoint |
|---|---|---|
| Register | POST | `/api/auth/register` |
| Login | POST | `/api/auth/login` |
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

**Backend developer:** Member 5 – Backend and Database