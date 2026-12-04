# API contract

_Sprint Zero build. Stack: node-react. Data layer: local. Level: MVP._

## Auth

The backend exposes `POST /auth/signup`, `POST /auth/login` and `GET /auth/me`. Signup and login take `{ email, password }` and return `{ access_token, user }`. The `access_token` is a JWT signed by the backend with `process.env.JWT_SECRET`, which defaults to `"sprint-zero-dev-secret"`. It expires after 7 days. The client stores the token in `localStorage` and sends it as `Authorization: Bearer <token>` on every protected call. Logging out is client-side only: the client discards the token. There is no logout endpoint.

Missing, invalid or expired tokens return `401 Unauthorized` with `{ "error": "unauthorized", "message": "Please log in again." }`. Watchlist items are scoped to the authenticated user by `user_id`. List endpoints return only the current user's items, and get and delete check ownership first. If an item belongs to another user, the API returns `404`, exactly as if it did not exist.

## Base URL

`http://localhost:3001` (Express backend, node-react profile). The React frontend runs on `http://localhost:5173`. The backend enables CORS for that origin.

## Entities

- `User`: an account with an email and a hashed password.
- `Hotel`: a seeded, read-only hotel belonging to one of four programs (`hyatt`, `marriott`, `hilton`, `ihg`), located in one seeded city.
- `Availability`: seeded, read-only rows giving the standard-room award price in points for one hotel on one night. If there is no row for a hotel and night, there is no award availability that night.
- `WatchlistItem`: a user's saved hotel with a check-in and check-out date.

Hotels and availability are reference data created only by the seed script, so they have no create, update or delete endpoints. WatchlistItem has list, get, create and delete. It has no update, because the user stories have no edit flow. To change dates, the user removes the item and saves it again.

### Shared shapes

**Program codes and labels** (fixed):

| `program`  | `program_name`   |
|------------|------------------|
| `hyatt`    | World of Hyatt   |
| `marriott` | Marriott Bonvoy  |
| `hilton`   | Hilton Honors    |
| `ihg`      | IHG One Rewards  |

**Hotel object** (used in search results and watchlist items):

```json
{
  "id": 12,
  "name": "Andaz Tokyo",
  "program": "hyatt",
  "program_name": "World of Hyatt",
  "brand": "Andaz",
  "city": { "slug": "tokyo", "name": "Tokyo", "country": "Japan" }
}
```

**Stay pricing fields** (computed from Availability for a `check_in`/`check_out` range, the same way in search and watchlist):

- `nights`: integer count of nights (`check_out - check_in`).
- `nightly`: one entry per night from `check_in` up to but not including `check_out`, in date order: `{ "date": "YYYY-MM-DD", "points": integer | null }`. `null` means not available.
- `available_nights`: count of entries with non-null `points`.
- `fully_available`: `true` if `available_nights === nights`.
- `total_points`: the sum of nightly points when `fully_available`, otherwise `null`.

Dates are plain calendar dates as `"YYYY-MM-DD"` strings with no time zone.

## Endpoints

### POST /auth/signup

**Purpose:** Create an account and sign in.
**Auth:** public
**Request body:**

```json
{ "email": "demo@awardnights.com", "password": "demo1234" }
```

**Response:** `201 Created`

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": 3, "email": "demo@awardnights.com", "created_at": "2026-11-30T18:04:11Z" }
}
```

**Errors:**
- `400 {"error":"validation_error","message":"Enter a valid email and a password of at least 8 characters."}` if the email is missing or malformed, or the password has fewer than 8 characters.
- `409 {"error":"email_taken","message":"An account with this email already exists."}`

**Notes:** Emails are trimmed and lowercased before storing and comparing. Passwords are hashed with `bcryptjs`.

### POST /auth/login

**Purpose:** Sign in with an existing account.
**Auth:** public
**Request body:**

```json
{ "email": "demo@awardnights.com", "password": "demo1234" }
```

**Response:** `200 OK`, same shape as signup.

```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": { "id": 3, "email": "demo@awardnights.com", "created_at": "2026-11-30T18:04:11Z" }
}
```

**Errors:**
- `400 {"error":"validation_error","message":"Enter your email and password."}` if the email or password is missing.
- `401 {"error":"invalid_credentials","message":"Incorrect email or password."}` if the email is unknown or the password is wrong. Both cases return the same message.

### GET /auth/me

**Purpose:** Return the current user. The frontend calls it on load to restore the session.
**Auth:** required
**Request body:** none
**Response:** `200 OK`

```json
{ "user": { "id": 3, "email": "demo@awardnights.com", "created_at": "2026-11-30T18:04:11Z" } }
```

**Errors:** `401 unauthorized`

### GET /cities

**Purpose:** List the seeded cities and the date window that has seeded availability. Used for the search form's city select and default dates.
**Auth:** required
**Request body:** none
**Response:** `200 OK`

```json
{
  "cities": [
    { "slug": "cancun", "name": "Cancun", "country": "Mexico", "hotel_count": 9 },
    { "slug": "london", "name": "London", "country": "United Kingdom", "hotel_count": 12 },
    { "slug": "maui", "name": "Maui", "country": "United States", "hotel_count": 9 },
    { "slug": "new-york", "name": "New York", "country": "United States", "hotel_count": 14 },
    { "slug": "paris", "name": "Paris", "country": "France", "hotel_count": 11 },
    { "slug": "tokyo", "name": "Tokyo", "country": "Japan", "hotel_count": 12 }
  ],
  "availability_window": { "first_night": "2026-11-30", "last_night": "2027-02-27" }
}
```

**Errors:** `401 unauthorized`
**Notes:** Cities are sorted by name. `availability_window` is the earliest and latest date in the Availability table.

### GET /search

**Purpose:** Core loop. Search one city for a stay and get the nightly points prices for every hotel across the four chains.
**Auth:** required
**Query parameters:**
- `city` (required): a city slug, for example `tokyo`.
- `check_in` (required): `YYYY-MM-DD`.
- `check_out` (required): `YYYY-MM-DD`. Must be after `check_in`, and the stay can be at most 14 nights.
- `program` (optional): one of `hyatt`, `marriott`, `hilton`, `ihg`. If omitted, all four are searched.

Example: `GET /search?city=tokyo&check_in=2026-12-14&check_out=2026-12-17`

**Response:** `200 OK`

```json
{
  "city": { "slug": "tokyo", "name": "Tokyo", "country": "Japan" },
  "check_in": "2026-12-14",
  "check_out": "2026-12-17",
  "nights": 3,
  "program": null,
  "results": [
    {
      "hotel": {
        "id": 12, "name": "Andaz Tokyo", "program": "hyatt", "program_name": "World of Hyatt",
        "brand": "Andaz", "city": { "slug": "tokyo", "name": "Tokyo", "country": "Japan" }
      },
      "nightly": [
        { "date": "2026-12-14", "points": 25000 },
        { "date": "2026-12-15", "points": 25000 },
        { "date": "2026-12-16", "points": 25000 }
      ],
      "available_nights": 3,
      "fully_available": true,
      "total_points": 75000,
      "saved_watchlist_id": 41
    },
    {
      "hotel": {
        "id": 18, "name": "Conrad Tokyo", "program": "hilton", "program_name": "Hilton Honors",
        "brand": "Conrad", "city": { "slug": "tokyo", "name": "Tokyo", "country": "Japan" }
      },
      "nightly": [
        { "date": "2026-12-14", "points": 95000 },
        { "date": "2026-12-15", "points": null },
        { "date": "2026-12-16", "points": 110000 }
      ],
      "available_nights": 2,
      "fully_available": false,
      "total_points": null,
      "saved_watchlist_id": null
    }
  ]
}
```

**Errors:**
- `400 {"error":"validation_error","message":"Check-out must be after check-in."}`
- `400 {"error":"validation_error","message":"Stays are limited to 14 nights."}`
- `400 {"error":"validation_error","message":"city, check_in and check_out are required."}` (this message also covers malformed dates)
- `400 {"error":"validation_error","message":"Unknown program."}`
- `404 {"error":"not_found","message":"City not found."}`
- `401 unauthorized`

**Notes:**
- Every hotel in the city (filtered by `program` if given) is returned, even if it has no availability in the range. Its nights are all `null`.
- Sort order: fully available hotels first, ascending by `total_points`. Then the rest, descending by `available_nights`. Ties are broken by hotel name, A to Z.
- `saved_watchlist_id` is the id of the current user's watchlist item with the same hotel, `check_in` and `check_out`, or `null`. It lets the UI show "Saved".
- Dates outside the seeded window are not an error. They simply return `null` nights.

### GET /watchlist

**Purpose:** List the current user's saved stays with current pricing.
**Auth:** required
**Request body:** none
**Response:** `200 OK`

```json
{
  "items": [
    {
      "id": 41,
      "hotel": {
        "id": 12, "name": "Andaz Tokyo", "program": "hyatt", "program_name": "World of Hyatt",
        "brand": "Andaz", "city": { "slug": "tokyo", "name": "Tokyo", "country": "Japan" }
      },
      "check_in": "2026-12-14",
      "check_out": "2026-12-17",
      "nights": 3,
      "nightly": [
        { "date": "2026-12-14", "points": 25000 },
        { "date": "2026-12-15", "points": 25000 },
        { "date": "2026-12-16", "points": 25000 }
      ],
      "available_nights": 3,
      "fully_available": true,
      "total_points": 75000,
      "created_at": "2026-11-30T18:12:45Z"
    }
  ]
}
```

**Errors:** `401 unauthorized`
**Notes:** Items are sorted newest first by `created_at`. Pricing is recalculated from current Availability on every request. Returns `{ "items": [] }` when the user has no items.

### GET /watchlist/:id

**Purpose:** Get one saved stay.
**Auth:** required
**Request body:** none
**Response:** `200 OK` with a single watchlist item object, the same shape as an entry in `items` above, unwrapped.
**Errors:** `404 {"error":"not_found","message":"Watchlist item not found."}` if the item is missing or owned by another user. `401 unauthorized`.

### POST /watchlist

**Purpose:** Save a hotel and dates to the current user's watchlist.
**Auth:** required
**Request body:**

```json
{ "hotel_id": 12, "check_in": "2026-12-14", "check_out": "2026-12-17" }
```

**Response:** `201 Created` with the full watchlist item object (the same shape as in `GET /watchlist/:id`).
**Errors:**
- `400 {"error":"validation_error","message":"hotel_id, check_in and check_out are required."}` if a field is missing or malformed.
- `400 validation_error` with "Check-out must be after check-in." or "Stays are limited to 14 nights.", the same as `/search`.
- `404 {"error":"not_found","message":"Hotel not found."}`
- `401 unauthorized`

**Notes:** Saving is idempotent per user, hotel, check-in and check-out. If an identical item already exists, the API returns `200 OK` with the existing item and creates no duplicate. This is enforced by a unique index.

### DELETE /watchlist/:id

**Purpose:** Remove a saved stay.
**Auth:** required
**Request body:** none
**Response:** `204 No Content`
**Errors:** `404 not_found` if the item is missing or owned by another user. `401 unauthorized`.

### GET /health

**Purpose:** Liveness check for launch and QA.
**Auth:** public
**Response:** `200 OK` `{ "status": "ok" }`

## Seed data requirements

- Six cities: New York, Tokyo, Paris, London, Maui, Cancun.
- Each city has real-sounding hotels from all four programs, with 2 to 4 per program per city. Examples: Park Hyatt Tokyo, Andaz Tokyo, The Ritz-Carlton Tokyo, Tokyo Marriott Hotel, Conrad Tokyo, Hilton Tokyo, InterContinental Tokyo Bay, ANA InterContinental Tokyo.
- Availability covers every night from the seed date for 90 days. Points follow each program's pricing style: Hyatt uses fixed category prices with off-peak, standard and peak levels (for example 20,000/25,000/30,000), while Marriott, Hilton and IHG vary night to night in round thousands, with higher prices on Fridays and Saturdays. About 15% of hotel-nights have no row, meaning not available. Use a deterministic pseudo-random generator so that re-seeding gives the same pattern relative to the seed date.
- Demo user: `demo@awardnights.com` / `demo1234`, with 2 to 3 watchlist items already saved for dates within the window.
- The seed is idempotent. It recreates the hotels and availability, and keeps or recreates the demo user and their watchlist.

## Conventions

- All request and response bodies are JSON.
- Timestamps are ISO 8601 UTC strings (for example `"2026-11-30T18:12:45Z"`). Stay dates are `"YYYY-MM-DD"`.
- IDs are SQLite integer primary keys, used consistently for users, hotels and watchlist items. Cities use string slugs.
- The backend never returns `user_id` in response bodies. It is implicit from the session.
- `POST` returns `201 Created` with the created resource, except for the idempotent duplicate case on `POST /watchlist`, which returns `200`.
- There are no `PUT` endpoints in this build.
- `DELETE` returns `204 No Content`.
- Error responses use the shape `{ "error": "short_code", "message": "Human readable." }`.

## What agents must NOT do

- Do not add or remove endpoints without updating this file first.
- Do not change response shapes. The frontend and backend engineers build against this document in parallel, and any drift in shapes breaks the build.
- Do not skip JWT middleware on protected routes.
- Do not call any real hotel website or API. All availability comes from the seed.
