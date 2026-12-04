# Decisions

_Sprint Zero build compared to rooms.aero. Level: MVP._

## Why this document exists

AwardNights is a simplified rebuild of rooms.aero, the hotel award search engine from the seats.aero team. rooms.aero searches seven hotel programs using data it collects from them continuously, and adds alerts, maps, program-wide exploration and paid extras on top. We built the MVP level, which means one core loop working end-to-end with real accounts and saved data. The loop is: search a city and dates across Hyatt, Marriott, Hilton and IHG, compare nightly points prices, and save options to a watchlist. Everything that doesn't serve that loop was cut, and each cut is logged below so stakeholders can see what the simplification costs.

## Scope decisions

### Sample availability instead of live data collection

- **Reference does:** runs a background collector that checks award availability with each hotel program and refreshes it periodically.
- **We chose to:** use realistic seeded availability (real hotel names and realistic points prices that vary by night) stored in a local database.
- **Reason:** live scraping is explicitly excluded in scope.md. None of the chains offers a public award API, and the core loop can be proven on sample data.

### Four programs instead of seven

- **Reference does:** covers Hyatt, Marriott, Hilton, IHG, Choice, Wyndham and I Prefer.
- **We chose to:** cover only Hyatt, Marriott, Hilton and IHG.
- **Reason:** the core loop in scope.md names those four chains. The other three add seed data without proving anything new.

### Watchlist instead of alerts

- **Reference does:** lets users create alerts that notify them when matching rooms are released, with richer date-range alerts on Pro.
- **We chose to:** let users save a hotel and dates to a watchlist they can view and remove, with no notifications.
- **Reason:** email and push alerts are excluded in scope.md. The watchlist captures the same "save this for later" intent and completes the core loop.

### Login required to search

- **Reference does:** lets anyone search and explore without an account.
- **We chose to:** require sign-in before searching.
- **Reason:** the MVP level requires real accounts, and the watchlist is personal. Putting everything behind login keeps the flow simple to test end-to-end.

### One search form instead of multi-week and consecutive-night search

- **Reference does:** searches whole weeks at a time and finds hidden consecutive-night availability across a region.
- **We chose to:** search one city for one check-in to check-out range (up to 14 nights) and show nightly prices plus whether the whole stay is available.
- **Reason:** the core loop only needs a city and a date range. Region-wide and flexible-date search are refinements beyond MVP.

### Sorting by total points only

- **Reference does:** sorts by date or by room type such as suites.
- **We chose to:** treat sort by total points and filter by chain as should-haves, and track only standard rooms.
- **Reason:** room types multiply the seed data and the UI without changing the core loop.

### No explore-by-program view

- **Reference does:** lists every tracked hotel in a program with filters for brand, country and points value.
- **We chose not to** build it.
- **Reason:** it is a browsing tool outside the search-then-save loop in scope.md.

### No map

- **Reference does:** shows hotels on a map, colour-coded by program.
- **We chose not to** build it.
- **Reason:** maps are excluded in scope.md.

### No cash-rate search

- **Reference does:** finds cheap cash rates to compare against points (Pro).
- **We chose not to** build it.
- **Reason:** cash-price comparison is excluded in scope.md.

### No Marriott certificate finder

- **Reference does:** finds hotels bookable with Marriott free-night certificates (Pro).
- **We chose not to** build it.
- **Reason:** it's a Pro add-on outside the core loop. Certificate logic is program-specific.

### No booking, payments or paid tier

- **Reference does:** sends users to the chain to book, and sells a Pro subscription shared with seats.aero.
- **We chose to:** show prices only, with no booking links, no payments and no tiers.
- **Reason:** booking and payments are excluded in scope.md. A paid tier makes no sense for a demo build.

### No flights, transfer partners or mobile app

- **Reference does:** shares an account with seats.aero flight search and has mobile apps.
- **We chose not to** build any of these.
- **Reason:** flights, transfer partners and a mobile app are all excluded in scope.md.

### No dark mode

- **Reference does:** offers a dark mode toggle.
- **We chose not to** build it.
- **Reason:** it's visual polish above the MVP level.

## Technical decisions

### Stack: node-react with the local data layer

- **We chose:** a React (Vite) frontend and an Express backend, with data, accounts and login stored in a local SQLite database. The backend issues its own login tokens.
- **Reason:** the local data layer means the demo runs right after cloning with no accounts, keys or setup. Sprint Zero builds from a small catalog of profiles so the build stays predictable.

### Project type: web-app

- **We chose:** a browser UI plus an API.
- **Reason:** the audience compares hotels visually, and the assignment demo is a video of someone using the app.

### Seeded data window relative to the seed date

- **We chose:** to generate availability for about 90 days starting from the day the seed runs.
- **Reason:** the demo should always show results for upcoming dates. Re-running the seed refreshes the window.

### Testing: Playwright via MCP

- **We chose:** Playwright driven by the QA sub-agent through the Playwright MCP.
- **Reason:** browser-driven tests cover the real user journey, including sign-up, login, logout and the search-and-save loop. With MCP the agent drives the browser without us wiring up a test framework by hand.

### Landing page at `/` for signed-out visitors

- **We chose:** signed-out visitors see a short landing page at `/` with "Log in" and "Sign up" links. Signed-in users are sent straight to `/search`.
- **Reason:** the Sprint Zero frontend and QA conventions expect an entry page at `/`. Every product page still requires login.

### Generic demo login

- **We chose:** the seeded demo account is `demo@awardnights.com` / `demo1234`.
- **Reason:** a generic, obviously-demo login is easier to remember and read out in the demo video than a persona-style email.

### Build level: MVP

- **We chose:** MVP.
- **Reason:** the assignment asks for a working core loop with real accounts and saved data. MVP is exactly that, with no production polish.

## What we'd add next

1. **Price-drop alerts on watchlist items.** This is the feature that brings users back. The watchlist already stores what to watch.
2. **Live or semi-live availability for one program.** It would turn sample data into a real tool, starting with the program with the most accessible data.
3. **Flexible-date search.** Searching a month to find the cheapest consecutive nights is the reference's biggest advantage.
4. **Cents-per-point value next to cash prices.** It helps users decide whether a points booking is worth it.
5. **Map view.** It's useful when choosing between neighbourhoods in a big city.
