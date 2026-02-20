
# Voucher Seat Assignment

This is a full-stack application for generating unique seat assignments for flight crews, built with:
- **Backend:** Node.js, Express, TypeScript, SQLite
- **Frontend:** React, TypeScript, Vite

## Project Structure

```
project/
├── backend/       # Express API & SQLite DB
└── frontend/      # React Client
```

## Prerequisites

- Node.js (v14 or higher)
- npm

## Setup & Run

### 1. Backend Setup

Open a terminal and run:

```bash
cd project/backend
npm install
npm run dev
```

- The server will start on `http://localhost:3000`.
- The SQLite database `vouchers.db` will be created automatically in the `project` root folder (parent of `backend`).

### 2. Frontend Setup

Open a **new** terminal and run:

```bash
cd project/frontend
npm install
npm run dev
```

- The frontend will start (usually `http://localhost:5173`).
- Open this URL in your browser.

## Testing & Usage

### Web Interface
1. Fill in the form:
   - **Crew Name**: (e.g., John Doe)
   - **Crew ID**: (e.g., 12345)
   - **Flight Number**: (e.g., GA101)
   - **Flight Date**: DD-MM-YYYY format (e.g., 25-12-2025)
   - **Aircraft Type**: Select from dropdown.
2. Click **Generate Vouchers**.
3. **Success**: You should see 3 unique seats (e.g., 1A, 5C, 10F).
4. **Error (Duplicate)**: Try clicking "Generate Vouchers" again without changing Flight Number & Date. You should see an error: "Vouchers already generated for this flight and date".

### API Testing (cURL)

**1. Check Existence:**
```bash
curl -X POST http://localhost:3000/api/check \
  -H "Content-Type: application/json" \
  -d '{"flightNumber": "GA100", "date": "2025-10-10"}'
```
Response: `{"exists": false}` (or true if already generated)

**2. Generate Vouchers:**
```bash
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Jane Doe",
    "id": "999",
    "flightNumber": "GA100",
    "date": "2025-10-10",
    "aircraft": "ATR"
  }'
```
Response: `{"success": true, "seats": ["1A", "4C", "10D"]}`

## Checklist Testing & Edge Cases

| Test Case | Expected Result |
|-----------|-----------------|
| **Normal Flow** | Generates 3 unique seats within valid range. |
| **Duplicate Request** | Same Flight No + Date -> Error "Vouchers already generated...". |
| **Invalid Date Format** | Client: Regex check. Server: Should store/check consistently. |
| **Invalid Aircraft** | Server returns 400 Bad Request. |
| **Race Condition** | Concurrent detailed requests for same flight/date -> Only one succeeds (DB Unique Constraint). |
| **Seat Rules (ATR)** | No seats B or E. Rows 1-18 only. |
| **Seat Rules (A320/B737)** | Seats A-F. Rows 1-32. |

## Notes
- **Database**: SQLite file is stored at `project/vouchers.db` relative to backend execution.
- **Constraints**: A UNIQUE index on `(flight_number, flight_date)` enforces the one-time generation rule at the database level.

## Docker Support (Bonus)

To run the application using Docker Compose:

```bash
docker-compose up --build
```

- **Backend**: http://localhost:3000
- **Frontend**: http://localhost:8080 (Mapped from container port 80)
- **Database**: Persisted in `./vouchers.db` on host.
