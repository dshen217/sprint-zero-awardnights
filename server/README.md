# AwardNights API

The backend for AwardNights. It's an Express server that keeps everything in a local SQLite file (`server/data.db`) and issues its own login tokens.

**You don't need an account, API key or `.env` file.** It runs as soon as the dependencies are installed.

## Run it

From the `server/` folder:

1. `npm install`
2. `npm run seed` (or `node seed.js`). This creates the database and loads the sample data. It prints the demo login: `demo@awardnights.com` / `demo1234`.
3. `node index.js` (or `npm start`). The API runs at `http://localhost:3001`.

You can run the seed again at any time. It rebuilds the hotels and the 90 days of availability starting from today, then resets the demo user's watchlist. Other accounts are kept.

## What's inside

- `index.js`: starts the server, sets up CORS for `http://localhost:5173` and registers the routes.
- `routes/`: one file per resource (`auth`, `cities`, `search`, `watchlist`).
- `db.js`: opens the SQLite file and creates the tables if they don't exist.
- `auth.js`: signs tokens and checks them on protected routes. Tokens last 7 days. The signing secret comes from `JWT_SECRET` and defaults to `sprint-zero-dev-secret`.
- `pricing.js`: converts the nightly availability rows into the stay pricing fields that search and the watchlist both return.
- `seed.js` and `seed-data.js`: the sample cities, hotels and pricing rules.

The endpoints are documented in `docs/api-contract.md`.
