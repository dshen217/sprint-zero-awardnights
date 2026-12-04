// Shared helpers that turn database rows into the contract's response shapes.
const { db } = require('./db');
const { addDays, daysBetween } = require('./dates');

const PROGRAM_NAMES = {
  hyatt: 'World of Hyatt',
  marriott: 'Marriott Bonvoy',
  hilton: 'Hilton Honors',
  ihg: 'IHG One Rewards',
};

// SQL fragment that selects a hotel joined with its city.
const HOTEL_COLUMNS = `
  h.id AS hotel_id, h.name AS hotel_name, h.program, h.brand,
  c.slug AS city_slug, c.name AS city_name, c.country AS city_country`;

// Builds the "Hotel object" from a row selected with HOTEL_COLUMNS.
function hotelObject(row) {
  return {
    id: row.hotel_id,
    name: row.hotel_name,
    program: row.program,
    program_name: PROGRAM_NAMES[row.program],
    brand: row.brand,
    city: { slug: row.city_slug, name: row.city_name, country: row.city_country },
  };
}

// Returns a Map of hotel_id -> Map(date -> points) for nights in [checkIn, checkOut).
function loadAvailability(hotelIds, checkIn, checkOut) {
  const byHotel = new Map(hotelIds.map((id) => [id, new Map()]));
  if (hotelIds.length === 0) return byHotel;
  const placeholders = hotelIds.map(() => '?').join(',');
  const rows = db
    .prepare(
      `SELECT hotel_id, date, points FROM availability
       WHERE hotel_id IN (${placeholders}) AND date >= ? AND date < ?`
    )
    .all(...hotelIds, checkIn, checkOut);
  for (const r of rows) byHotel.get(r.hotel_id).set(r.date, r.points);
  return byHotel;
}

// Computes the "Stay pricing fields" for one hotel's nightly prices.
function stayPricing(pointsByDate, checkIn, checkOut) {
  const nights = daysBetween(checkIn, checkOut);
  const nightly = [];
  for (let i = 0; i < nights; i++) {
    const date = addDays(checkIn, i);
    const points = pointsByDate.has(date) ? pointsByDate.get(date) : null;
    nightly.push({ date, points });
  }
  const available = nightly.filter((n) => n.points !== null);
  const fully_available = available.length === nights;
  const total_points = fully_available ? available.reduce((sum, n) => sum + n.points, 0) : null;
  return { nights, nightly, available_nights: available.length, fully_available, total_points };
}

module.exports = { PROGRAM_NAMES, HOTEL_COLUMNS, hotelObject, loadAvailability, stayPricing };
