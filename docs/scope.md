# Sprint Zero — Scope

## Reference

- **Company URL:** https://rooms.aero
- **Repo URL:** not provided

## Build configuration

- **Project type:** web-app
- **Stack profile:** node-react
- **Data layer:** local

A React + Vite UI talking to an Express API, with data and auth stored locally in SQLite (no external account needed).

## Build level

**MVP**

Real auth and real data stored in SQLite, with the one core loop (search across the four chains, then save to a watchlist) working end-to-end.

## Core loop

A signed-in user searches a city and date range across Hyatt, Marriott, Hilton and IHG, sees the points-per-night price for each hotel on each date, and saves a hotel plus its dates to a personal watchlist that persists and can be viewed and removed later.

## Excludes

- Live scraping or real-time award availability from Hyatt, Marriott, Hilton or IHG websites (all availability comes from realistic seeded data)
- Email or push alerts and notifications
- Booking and payment flows
- Cash-price comparison
- Points transfer partners and transfer calculations
- Maps
- Mobile app
- Flight award search

## Assumptions made during scoping

- [ASSUMED] Award availability is seeded: real hotel names, real chain programs and realistic points prices across a rolling window of dates, but availability itself is simulated, since none of the four chains offers a public award-availability API.
- [ASSUMED] The seeded data covers a handful of popular destination cities so the search returns meaningful results in a demo.
