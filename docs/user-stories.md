# User stories

_Level: MVP. Expanded from `docs/prd.md`._

## Must-have

### Story 1 — Sign up

**Story:** As a new user, I want to sign up with email and password so that I can access the product.

**Acceptance criteria:**

- Given I am on `/signup`, when I enter a new email (for example `demo@awardnights.com`) and a password of at least 8 characters and click "Sign up", then my account is created, I am signed in, and I land on `/search`.
- Given an account already exists for `demo@awardnights.com`, when I sign up with that email, then I see the error "An account with this email already exists." and I stay on `/signup`.
- Given I enter a password shorter than 8 characters, when I click "Sign up", then I see an error mentioning the 8-character minimum and no account is created.
- Given I am on `/signup`, then a "Log in" link takes me to `/login`.

**Priority:** Must-have
**Effort:** Small

### Story 2 — Log in

**Story:** As a returning user, I want to log in so that I can see my own data.

**Acceptance criteria:**

- Given I have an account, when I enter my email and password on `/login` and click "Log in", then I land on `/search` and the header shows my email and a "Log out" button.
- Given I enter a wrong password, when I click "Log in", then I see the error "Incorrect email or password." and I stay on `/login`.
- Given I am on `/login`, then a "Sign up" link takes me to `/signup`.

**Priority:** Must-have
**Effort:** Small

### Story 3 — Session persists across reload

**Story:** As a signed-in user, I want my session to persist across reloads so that I don't have to log in every time.

**Acceptance criteria:**

- Given I am signed in and on `/watchlist`, when I reload the page, then I am still on `/watchlist` and the header still shows my email.
- Given I am signed in, when I open `/login`, then I am sent to `/search`.

**Priority:** Must-have
**Effort:** Small

### Story 4 — Log out

**Story:** As a signed-in user, I want to log out so that my session ends.

**Acceptance criteria:**

- Given I am signed in, when I click "Log out" in the header, then I land on `/login` and the header no longer shows my email.
- Given I have logged out, when I visit `/search` or `/watchlist` directly, then I am redirected to `/login`.
- Given I have logged out, when I reload, then I am still signed out.

**Priority:** Must-have
**Effort:** Small

### Story 5 — Search a city and dates across chains

**Story:** As a signed-in user, I want to search a city with a check-in and check-out date so that I see award options across Hyatt, Marriott, Hilton and IHG at once.

**Acceptance criteria:**

- Given I am on `/search`, then I see a "City" select listing the seeded cities, a "Check-in" date input, a "Check-out" date input and a "Search" button. A note says the availability is sample data.
- Given I pick "Tokyo", a check-in date within the seeded window and a check-out date 3 nights later, when I click "Search", then I see a list of result cards for hotels in Tokyo, including hotels from at least three of the four chains.
- Given my check-out date is on or before my check-in date, when I click "Search", then I see the error "Check-out must be after check-in." and no results are shown.
- Given my stay is longer than 14 nights, when I click "Search", then I see the error "Stays are limited to 14 nights." and no results are shown.

**Priority:** Must-have
**Effort:** Medium

### Story 6 — Nightly points prices on each result

**Story:** As a signed-in user, I want each result to show the hotel, its chain and the points price for every night in my range so that I can compare nights and hotels.

**Acceptance criteria:**

- Given results are shown for a 3-night search, then each result card shows the hotel name, a chain label (one of "World of Hyatt", "Marriott Bonvoy", "Hilton Honors", "IHG One Rewards"), the brand, and exactly 3 nightly cells.
- Given a night has award availability, then its cell shows the date and the points price formatted with thousands separators (for example "25,000 pts").
- Given a night has no award availability, then its cell shows "Not available".

**Priority:** Must-have
**Effort:** Medium

### Story 7 — Stay total

**Story:** As a signed-in user, I want to see the total points for the full stay, or a clear note that some nights are unavailable, so that I know whether the whole stay is bookable with points.

**Acceptance criteria:**

- Given every night is available at a hotel, then its card shows "Total: N pts" with the sum of the nightly prices.
- Given one or more nights are unavailable, then its card shows "Not bookable for full stay (X of Y nights available)" instead of a total.
- Given results are shown, then fully bookable hotels come first, ordered by lowest total points.

**Priority:** Must-have
**Effort:** Small

### Story 8 — Save to watchlist

**Story:** As a signed-in user, I want to save a hotel and my dates to my watchlist from the results so that I can come back to it.

**Acceptance criteria:**

- Given results are shown, when I click "Save" on a hotel card, then the button changes to "Saved" and is disabled.
- Given I saved a hotel, when I open `/watchlist`, then that hotel appears with my check-in and check-out dates.
- Given I already saved a hotel for the same dates, when I search the same dates again, then that hotel's button already shows "Saved".
- Given I saved an item, when I log out and log back in, then the item is still on `/watchlist`.

**Priority:** Must-have
**Effort:** Small

### Story 9 — View watchlist

**Story:** As a signed-in user, I want to view my watchlist so that I can review the options I saved.

**Acceptance criteria:**

- Given I am signed in, when I click "Watchlist" in the header, then I land on `/watchlist`.
- Given I have saved items, then each item shows the hotel name, chain label, city, check-in and check-out dates, number of nights, and either "Total: N pts" or "Not bookable for full stay (X of Y nights available)". The newest item is shown first.
- Given I have no saved items, then I see "Your watchlist is empty." and a link to `/search`.
- Given another user has saved items, then none of their items appear on my `/watchlist`.

**Priority:** Must-have
**Effort:** Small

### Story 10 — Remove from watchlist

**Story:** As a signed-in user, I want to remove an item from my watchlist so that it only holds options I still care about.

**Acceptance criteria:**

- Given I have a saved item on `/watchlist`, when I click its "Remove" button, then the item disappears from the list.
- Given I removed an item, when I reload `/watchlist`, then the item is still gone.

**Priority:** Must-have
**Effort:** Small

## Should-have

### Story 11 — Filter by chain

**Story:** As a signed-in user, I want to filter search results by chain so that I can focus on the program where I have points.

**Acceptance criteria:**

- Given I am on `/search`, then there is a "Chain" select with options "All chains", "World of Hyatt", "Marriott Bonvoy", "Hilton Honors" and "IHG One Rewards", defaulting to "All chains".
- Given I select "World of Hyatt" and search, then every result card shows the "World of Hyatt" label.

**Priority:** Should-have
**Effort:** Small

### Story 12 — Cheapest first

**Story:** As a signed-in user, I want results sorted by total points so that the cheapest stays come first.

**Acceptance criteria:**

- Given results are shown, then fully bookable hotels appear in ascending order of total points, followed by partially available hotels ordered by most nights available.

**Priority:** Should-have
**Effort:** Small

### Story 13 — Only cities with data

**Story:** As a signed-in user, I want the city field to offer the cities that have data so that I don't search somewhere with no results.

**Acceptance criteria:**

- Given I open `/search`, then the "City" select lists only the seeded cities (New York, Tokyo, Paris, London, Maui, Cancun).
- Given I open `/search`, then the date inputs default to a check-in 14 days from today and a check-out 3 nights later, both within the seeded window.

**Priority:** Should-have
**Effort:** Small

## Nice-to-have

- Alerts when a saved stay drops in price (excluded at this level).
- Explore every hotel in one program (excluded at this level).
- See hotels on a map (excluded at this level).
- Compare points against cash rates (excluded at this level).

## Edge cases to discuss

- A search for dates partly or fully outside the seeded 90-day window returns hotels with "Not available" nights rather than an error.
- A user saves the same hotel and dates twice (for example by double-clicking). This should not create duplicate watchlist rows.
- A watchlist item's total is recalculated from current data each time the watchlist loads, so it can change if the seed is re-run.
- An expired or tampered login token should send the user back to `/login` rather than showing a broken page.

## Questions for the team

1. Should the watchlist also store the price at the moment of saving, to show changes over time? (Not blocking. The MVP shows the current price only.)
2. Is a 14-night maximum stay right for the demo? (Not blocking.)
