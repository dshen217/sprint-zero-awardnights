# Reference brief — rooms.aero

**Company URL:** https://rooms.aero
**Repo URL:** not provided
**Language(s):** n/a

---

## What it does

rooms.aero is a hotel award search engine from the team behind seats.aero, the airline award search tool. It answers one question for points collectors: "where and when can I book a hotel night with points, and how many points will it cost?" Instead of checking each hotel chain's website one date at a time, a user searches a whole region or weeks of dates at once, sees award prices across programs side by side, and sets alerts for when good rooms open up. The core product is free and needs no account; a paid seats.aero Pro subscription unlocks extra features.

## Core user flow

1. The user opens Search and enters a destination (city or region), a check-in date or date range, and the number of nights.
2. rooms.aero returns matching hotels from the tracked loyalty programs instantly, using data it has already collected and refreshed in the background.
3. Each result shows the hotel, its program and brand, and the points price per night for the dates searched. Results can be sorted by date or by room type (for example suites).
4. The user spots a good option, such as a hotel at a low points price on their dates, and either goes to the chain's site to book or creates an alert so they are notified when a matching room appears.
5. The user returns later to manage their alerts.

## How it works (high level)

- A background collector checks award availability with each hotel program periodically and stores it. Searches read from that stored data, which is why they are instant (and why the footer warns data "might not be up to date").
- Data is organised by program, hotel, date, and room type, with a points price for each night that has availability.
- Search, Explore and Map are three views over the same stored data: by query, by program list, and by geography.
- Accounts and paid features are shared with seats.aero.

## Feature inventory

| Feature | What it does |
|---------|--------------|
| Search | Find award stays by destination, check-in date and number of nights, with instant results |
| Multi-week search | Search across weeks of dates at a time instead of one date |
| Consecutive-night search | Finds stays where several nights in a row are bookable with points |
| Points-per-night pricing | Shows the points cost for each available night at each hotel |
| Sort by date or suites | Reorders results by date or by room type |
| Explore by program | Lists every tracked hotel in one program, filterable by brand, country and points value |
| Map | Shows tracked hotels in a region on a map, colour-coded by program |
| Program coverage | World of Hyatt, Marriott Bonvoy, Hilton Honors, IHG One Rewards, plus Choice, Wyndham and I Prefer |
| Free alerts | Notifies the user when rooms matching a date and points cost are released |
| Pro alerts | Alerts across date ranges, any date, and multiple nights (seats.aero Pro) |
| Cash-rate search | Finds cheap cash rates to compare against points (Pro) |
| Marriott certificate finder | Finds hotels bookable with Marriott free-night certificates (Pro) |
| Background data refresh | Periodically re-checks availability with each hotel program |
| No-registration use | Search and explore work without an account |
| Shared seats.aero account | One login and subscription across flights and hotels |
| Dark mode | Theme toggle |

## Who it's for

The person setting it up is a points-and-miles enthusiast or travel hacker who holds hotel loyalty points and wants to spend them well. The end user is the same person, planning a trip and looking for the cheapest or best award nights across chains.

## Things worth flagging

- The hard part of the real product is data collection. None of the chains offers a public award-availability API, and rooms.aero gets its data from a background collector. A simplified build has to replace this with seeded data, and the scope file excludes live scraping.
- The real product doesn't require an account for search. Our MVP requires login because the watchlist (our stand-in for alerts) is per-user and the scope level demands real auth.
- Points prices vary by date (peak and off-peak pricing, dynamic pricing at Marriott, Hilton and IHG versus Hyatt's category chart). Seeded data should reflect this so that comparing dates is meaningful.
- Alerts are rooms.aero's main way to bring users back. Our watchlist is a simpler, notification-free version of the same intent.
- No AI or LLM integration is visible in the product.
