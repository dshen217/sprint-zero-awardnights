// Seeds server/data.db with cities, hotels, 90 days of award availability and a demo user.
// Safe to run again: hotels and availability are recreated (with the same hotel ids),
// the demo user is kept and their watchlist is reset.
const bcrypt = require('bcryptjs');
const { db, createSchema } = require('./db');
const { CITIES, HOTELS, HYATT_CHART } = require('./seed-data');
const { today, addDays, dayOfWeek, nowTimestamp } = require('./dates');

const DAYS = 90;
const MISSING_RATE = 0.15;
const DEMO_EMAIL = 'demo@awardnights.com';
const DEMO_PASSWORD = 'demo1234';

// Small deterministic pseudo-random generator (mulberry32).
function makeRandom(seed) {
  let a = seed >>> 0;
  return function () {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Christmas through New Year counts as peak season.
function isHolidaySeason(date) {
  const md = date.slice(5);
  return md >= '12-20' || md <= '01-03';
}

function isWeekendNight(date) {
  const dow = dayOfWeek(date);
  return dow === 5 || dow === 6; // Friday and Saturday nights
}

function hyattPrice(category, date, rand) {
  const [offPeak, standard, peak] = HYATT_CHART[category];
  if (isHolidaySeason(date)) return peak;
  const r = rand();
  if (isWeekendNight(date)) return r < 0.5 ? peak : standard;
  if (r < 0.35) return offPeak;
  if (r < 0.9) return standard;
  return peak;
}

function dynamicPrice(base, date, rand) {
  let price = base * (0.8 + rand() * 0.4);
  if (isWeekendNight(date)) price *= 1.2;
  if (isHolidaySeason(date)) price *= 1.25;
  return Math.max(5000, Math.round(price / 1000) * 1000);
}

function seed() {
  createSchema();
  const startDate = today();

  const insertCity = db.prepare('INSERT INTO cities (slug, name, country) VALUES (?, ?, ?)');
  const insertHotel = db.prepare(
    'INSERT INTO hotels (id, name, program, brand, city_slug) VALUES (?, ?, ?, ?, ?)'
  );
  const insertNight = db.prepare('INSERT INTO availability (hotel_id, date, points) VALUES (?, ?, ?)');

  let hotelCount = 0;
  let nightCount = 0;

  db.transaction(() => {
    db.exec('DELETE FROM availability; DELETE FROM hotels; DELETE FROM cities;');

    for (const city of CITIES) insertCity.run(city.slug, city.name, city.country);

    // Hotel ids are assigned in a fixed order so they stay stable across re-seeds.
    let id = 0;
    for (const city of CITIES) {
      for (const [name, program, brand, priceKey] of HOTELS[city.slug]) {
        id += 1;
        insertHotel.run(id, name, program, brand, city.slug);
        hotelCount += 1;

        const rand = makeRandom(id * 7919);
        for (let i = 0; i < DAYS; i++) {
          const date = addDays(startDate, i);
          const missing = rand() < MISSING_RATE;
          const points =
            program === 'hyatt' ? hyattPrice(priceKey, date, rand) : dynamicPrice(priceKey, date, rand);
          if (missing) continue;
          insertNight.run(id, date, points);
          nightCount += 1;
        }
      }
    }
  })();

  // Demo user: keep if present (so their id is stable), otherwise create.
  const passwordHash = bcrypt.hashSync(DEMO_PASSWORD, 10);
  let demo = db.prepare('SELECT id FROM users WHERE email = ?').get(DEMO_EMAIL);
  if (demo) {
    db.prepare('UPDATE users SET password_hash = ? WHERE id = ?').run(passwordHash, demo.id);
  } else {
    const result = db
      .prepare('INSERT INTO users (email, password_hash, created_at) VALUES (?, ?, ?)')
      .run(DEMO_EMAIL, passwordHash, nowTimestamp());
    demo = { id: Number(result.lastInsertRowid) };
  }

  // Demo watchlist: three saved stays within the seeded window.
  const hotelId = (name) => db.prepare('SELECT id FROM hotels WHERE name = ?').get(name).id;
  const saved = [
    { hotel: 'Andaz Maui at Wailea Resort', inOffset: 40, nights: 4, savedDaysAgo: 3 },
    { hotel: 'InterContinental Paris Le Grand', inOffset: 25, nights: 2, savedDaysAgo: 2 },
    { hotel: 'Andaz Tokyo', inOffset: 14, nights: 3, savedDaysAgo: 1 },
  ];
  const insertItem = db.prepare(
    `INSERT INTO watchlist_items (user_id, hotel_id, check_in, check_out, created_at)
     VALUES (?, ?, ?, ?, ?)`
  );
  db.transaction(() => {
    db.prepare('DELETE FROM watchlist_items WHERE user_id = ?').run(demo.id);
    for (const s of saved) {
      const checkIn = addDays(startDate, s.inOffset);
      const createdAt = nowTimestamp(new Date(Date.now() - s.savedDaysAgo * 86400000));
      insertItem.run(demo.id, hotelId(s.hotel), checkIn, addDays(checkIn, s.nights), createdAt);
    }
  })();

  console.log(`Seeded ${CITIES.length} cities, ${hotelCount} hotels, ${nightCount} available hotel-nights`);
  console.log(`Availability window: ${startDate} to ${addDays(startDate, DAYS - 1)}`);
  console.log(`Demo user: ${DEMO_EMAIL} / ${DEMO_PASSWORD} (${saved.length} watchlist items)`);
}

seed();
