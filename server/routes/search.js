// GET /search — the core loop: nightly points prices for every hotel in a city.
const express = require('express');
const { db } = require('../db');
const { requireAuth } = require('../auth');
const { PROGRAM_NAMES, HOTEL_COLUMNS, hotelObject, loadAvailability, stayPricing } = require('../pricing');
const { validateStay, validationError } = require('../validation');
const { daysBetween } = require('../dates');

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const { city, check_in, check_out } = req.query;
  const program = req.query.program || null;

  if (typeof city !== 'string' || !city) {
    return validationError(res, 'city, check_in and check_out are required.');
  }
  const dateError = validateStay(check_in, check_out, 'city, check_in and check_out are required.');
  if (dateError) return validationError(res, dateError);
  if (program !== null && !PROGRAM_NAMES[program]) return validationError(res, 'Unknown program.');

  const cityRow = db.prepare('SELECT slug, name, country FROM cities WHERE slug = ?').get(city);
  if (!cityRow) return res.status(404).json({ error: 'not_found', message: 'City not found.' });

  const hotels = db
    .prepare(
      `SELECT ${HOTEL_COLUMNS} FROM hotels h JOIN cities c ON c.slug = h.city_slug
       WHERE h.city_slug = ? AND (? IS NULL OR h.program = ?)`
    )
    .all(city, program, program);

  const availability = loadAvailability(hotels.map((h) => h.hotel_id), check_in, check_out);

  // The current user's saved items for these exact dates: hotel_id -> watchlist id.
  const saved = new Map(
    db
      .prepare(
        `SELECT id, hotel_id FROM watchlist_items
         WHERE user_id = ? AND check_in = ? AND check_out = ?`
      )
      .all(req.userId, check_in, check_out)
      .map((r) => [r.hotel_id, r.id])
  );

  const results = hotels.map((row) => {
    const pricing = stayPricing(availability.get(row.hotel_id), check_in, check_out);
    return {
      hotel: hotelObject(row),
      nightly: pricing.nightly,
      available_nights: pricing.available_nights,
      fully_available: pricing.fully_available,
      total_points: pricing.total_points,
      saved_watchlist_id: saved.get(row.hotel_id) ?? null,
    };
  });

  // Fully available first (cheapest first), then the rest (most nights first), then by name.
  results.sort((a, b) => {
    if (a.fully_available !== b.fully_available) return a.fully_available ? -1 : 1;
    if (a.fully_available && a.total_points !== b.total_points) return a.total_points - b.total_points;
    if (!a.fully_available && a.available_nights !== b.available_nights) {
      return b.available_nights - a.available_nights;
    }
    return a.hotel.name.localeCompare(b.hotel.name);
  });

  res.json({
    city: cityRow,
    check_in,
    check_out,
    nights: daysBetween(check_in, check_out),
    program,
    results,
  });
});

module.exports = router;
