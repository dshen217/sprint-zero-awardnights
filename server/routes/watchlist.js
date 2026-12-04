// GET /watchlist, GET /watchlist/:id, POST /watchlist, DELETE /watchlist/:id
const express = require('express');
const { db } = require('../db');
const { requireAuth } = require('../auth');
const { HOTEL_COLUMNS, hotelObject, loadAvailability, stayPricing } = require('../pricing');
const { validateStay, validationError } = require('../validation');
const { nowTimestamp } = require('../dates');

const router = express.Router();
router.use(requireAuth);

const ITEM_SELECT = `
  SELECT w.id, w.check_in, w.check_out, w.created_at, ${HOTEL_COLUMNS}
  FROM watchlist_items w
  JOIN hotels h ON h.id = w.hotel_id
  JOIN cities c ON c.slug = h.city_slug`;

// Builds a full watchlist item (with fresh pricing) from a row selected with ITEM_SELECT.
function itemObject(row) {
  const availability = loadAvailability([row.hotel_id], row.check_in, row.check_out);
  const pricing = stayPricing(availability.get(row.hotel_id), row.check_in, row.check_out);
  return {
    id: row.id,
    hotel: hotelObject(row),
    check_in: row.check_in,
    check_out: row.check_out,
    ...pricing,
    created_at: row.created_at,
  };
}

// Finds one of the current user's items. Other users' items look like they don't exist.
function findItem(userId, id) {
  if (!/^\d+$/.test(String(id))) return null;
  return db.prepare(`${ITEM_SELECT} WHERE w.id = ? AND w.user_id = ?`).get(Number(id), userId);
}

function notFound(res) {
  return res.status(404).json({ error: 'not_found', message: 'Watchlist item not found.' });
}

router.get('/', (req, res) => {
  const rows = db
    .prepare(`${ITEM_SELECT} WHERE w.user_id = ? ORDER BY w.created_at DESC, w.id DESC`)
    .all(req.userId);
  res.json({ items: rows.map(itemObject) });
});

router.get('/:id', (req, res) => {
  const row = findItem(req.userId, req.params.id);
  if (!row) return notFound(res);
  res.json(itemObject(row));
});

router.post('/', (req, res) => {
  const { hotel_id, check_in, check_out } = req.body || {};
  const requiredMessage = 'hotel_id, check_in and check_out are required.';

  const hotelId = Number(hotel_id);
  if (hotel_id === undefined || hotel_id === null || hotel_id === '' || !Number.isInteger(hotelId) || hotelId < 1) {
    return validationError(res, requiredMessage);
  }
  const dateError = validateStay(check_in, check_out, requiredMessage);
  if (dateError) return validationError(res, dateError);

  if (!db.prepare('SELECT id FROM hotels WHERE id = ?').get(hotelId)) {
    return res.status(404).json({ error: 'not_found', message: 'Hotel not found.' });
  }

  // The unique index makes this a no-op when the same stay is already saved.
  const result = db
    .prepare(
      `INSERT INTO watchlist_items (user_id, hotel_id, check_in, check_out, created_at)
       VALUES (?, ?, ?, ?, ?)
       ON CONFLICT (user_id, hotel_id, check_in, check_out) DO NOTHING`
    )
    .run(req.userId, hotelId, check_in, check_out, nowTimestamp());

  const row = db
    .prepare(`${ITEM_SELECT} WHERE w.user_id = ? AND w.hotel_id = ? AND w.check_in = ? AND w.check_out = ?`)
    .get(req.userId, hotelId, check_in, check_out);

  res.status(result.changes === 1 ? 201 : 200).json(itemObject(row));
});

router.delete('/:id', (req, res) => {
  const row = findItem(req.userId, req.params.id);
  if (!row) return notFound(res);
  db.prepare('DELETE FROM watchlist_items WHERE id = ? AND user_id = ?').run(row.id, req.userId);
  res.status(204).end();
});

module.exports = router;
