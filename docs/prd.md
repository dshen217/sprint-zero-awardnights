# AwardNights — PRD

_Built with Sprint Zero. Reference: rooms.aero. Level: MVP._

## 1. Problem statement

People who collect hotel loyalty points (World of Hyatt, Marriott Bonvoy, Hilton Honors, IHG One Rewards) have a hard time finding when and where their points go furthest. Each chain's website searches one hotel and one set of dates at a time, and points prices change night by night. Planning a trip means opening four sites, re-running the same search for every date, and keeping notes in a spreadsheet. AwardNights puts all four programs in one search. You enter a city and dates once, see the points price for every hotel on every night side by side, and save the good options to a personal watchlist.

## 2. Goals

- Enable a points collector to see points-per-night prices across all four chains for a city and date range in under 10 seconds from opening the search page.
- Enable a signed-in user to save a hotel and dates to their watchlist in one click from the search results.
- Enable a returning user to see their saved watchlist immediately after logging in, with every item they saved earlier still there.
- Enable a new user to go from sign-up to their first search result in under 1 minute.

## 3. Non-goals

- Live or real-time award availability from Hyatt, Marriott, Hilton or IHG websites. All availability comes from realistic seeded data.
- Email or push alerts and notifications. The watchlist is saved but never notifies.
- Booking and payment. Users book on the chain's own site.
- Cash-price comparison or cents-per-point value calculations against cash rates.
- Points transfer partners and transfer calculations.
- Maps and geographic browsing.
- A mobile app (the web app only needs to be usable in a desktop browser).
- Flight award search.
- Programs beyond the four chains (Choice, Wyndham and I Prefer are not included).
- Explore-by-program listings, certificate finders and paid tiers.

## 4. Users & use cases

Maya has 180,000 Hyatt points and 90,000 Marriott points and wants four nights in Tokyo in the spring. She signs in, searches Tokyo for her dates, and sees every Hyatt, Marriott, Hilton and IHG hotel in the city with the points price for each night. The Park Hyatt is pricey on Saturday, but the Andaz is a flat price all week. She saves the Andaz for her dates to her watchlist and keeps looking.

Daniel is planning a long weekend in New York but his dates are flexible. He searches a nine-night window and scans each hotel's nightly row to spot the cheap nights. Then he saves two candidate hotels for different date ranges so he can compare them later.

A week later Maya logs back in to finalise her trip. Her watchlist shows the Andaz with her dates, the nights and the total points. She removes an option she has decided against and books the other on Hyatt's site.

## 5. User stories

### Must-have

- As a new user, I want to sign up with email and password so that I can access the product.
- As a returning user, I want to log in so that I can see my own data.
- As a signed-in user, I want my session to persist across reloads so that I don't have to log in every time.
- As a signed-in user, I want to log out so that my session ends.
- As a signed-in user, I want to search a city with a check-in and check-out date so that I see award options across Hyatt, Marriott, Hilton and IHG at once.
- As a signed-in user, I want each result to show the hotel, its chain and the points price for every night in my range so that I can compare nights and hotels.
- As a signed-in user, I want to see the total points for the full stay, or a clear note that some nights are unavailable, so that I know whether the whole stay is bookable with points.
- As a signed-in user, I want to save a hotel and my dates to my watchlist from the results so that I can come back to it.
- As a signed-in user, I want to view my watchlist so that I can review the options I saved.
- As a signed-in user, I want to remove an item from my watchlist so that it only holds options I still care about.

### Should-have

- As a signed-in user, I want to filter search results by chain so that I can focus on the program where I have points.
- As a signed-in user, I want to sort results by total points so that the cheapest stays come first.
- As a signed-in user, I want the city field to offer the cities that have data so that I don't search somewhere with no results.

### Nice-to-have

- As a points collector, I want alerts when a saved stay drops in price (excluded at this level).
- As a points collector, I want to explore every hotel in one program (excluded at this level).
- As a points collector, I want to see hotels on a map (excluded at this level).
- As a points collector, I want to compare points against cash rates (excluded at this level).

## 6. Acceptance criteria

**Sign up**
- Given I am on the sign-up page, when I enter a new email and a password of at least 8 characters and submit, then my account is created, I am signed in and I land on the search page.
- Given an account already exists for that email, when I try to sign up with it, then I see an error message and no new account is created.

**Log in**
- Given I have an account, when I enter the correct email and password, then I am signed in and land on the search page.
- Given I enter a wrong password, when I submit, then I see an error message and remain signed out.

**Session persists**
- Given I am signed in, when I reload the page, then I am still signed in and stay on the page I was on.

**Log out**
- Given I am signed in, when I click log out, then my session ends and I am returned to the login page.
- Given I am signed out, when I visit the search or watchlist page directly, then I am redirected to the login page.

**Search across chains**
- Given I am signed in, when I choose a seeded city (for example Tokyo) and a check-in and check-out date within the seeded window and submit, then I see a list of hotels in that city from all four chains that have data.
- Given the check-out date is not after the check-in date, or the stay is longer than 14 nights, when I submit, then I see a message explaining the problem and no search runs.

**Nightly prices per result**
- Given search results are shown, then each result shows the hotel name, the chain (Hyatt, Marriott, Hilton or IHG), the brand, and one cell per night in my range showing the points price, or "Not available" for nights with no award room.

**Stay total**
- Given every night in the range is available at a hotel, then the result shows the total points for the stay.
- Given one or more nights are unavailable, then the result shows that the full stay is not bookable with points and how many nights are available.

**Save to watchlist**
- Given search results are shown, when I click "Save" on a hotel, then that hotel and my check-in and check-out dates are stored in my watchlist and the button changes to show it is saved.
- Given I saved an item, when I log out and log back in, then the item is still in my watchlist.

**View watchlist**
- Given I have saved items, when I open the watchlist page, then I see each saved hotel with its chain, city, dates, number of nights and current total points (or the unavailable note).
- Given I have no saved items, when I open the watchlist, then I see a message pointing me to search.
- Given another user has saved items, then I never see their items in my watchlist.

**Remove from watchlist**
- Given I have a saved item, when I click "Remove", then it disappears from my watchlist and stays gone after a reload.

## 7. Risks & assumptions

**Risks**
- Seeded data is not real availability. A demo viewer could mistake it for live prices, so the UI should say plainly that the data is sample data.
- The seeded date window is fixed relative to when the seed runs. If the seed is old, searches for current dates may return nothing. Re-running the seed refreshes the window.
- The local SQLite database lives on one machine. It is fine for a demo but not shared between users on different machines.

**Assumptions**
- [ASSUMPTION] The seed covers six popular cities (for example New York, Tokyo, Paris, London, Maui and Cancun) with a few hotels per chain in each, and availability for roughly the next 90 days from the seed date.
- [ASSUMPTION] Points prices follow each chain's real pricing style: Hyatt uses fixed category prices with off-peak and peak levels, while Marriott, Hilton and IHG vary more night to night. Some nights have no award availability.
- [ASSUMPTION] Accounts use email and password only. There is no social login and no password reset at this level.
- [ASSUMPTION] Saving the same hotel with the same dates twice does not create a duplicate.

## 8. Open questions

- Should the watchlist show the price at the time of saving as well as the current price? (Not blocking. The MVP shows current price only.)
- Which six cities matter most for the demo? (Not blocking. The defaults above are used.)

## 9. Success metrics

- **Leading:** share of new users who run a search within their first session, and share of searches that lead to at least one watchlist save.
- **Lagging:** share of users who return and open their watchlist within 7 days of saving an item.
