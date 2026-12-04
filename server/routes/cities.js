// GET /cities — seeded cities plus the date window that has availability.
const express = require('express');
const { db } = require('../db');
const { requireAuth } = require('../auth');

const router = express.Router();

router.get('/', requireAuth, (req, res) => {
  const cities = db
    .prepare(
      `SELECT c.slug, c.name, c.country, COUNT(h.id) AS hotel_count
       FROM cities c LEFT JOIN hotels h ON h.city_slug = c.slug
       GROUP BY c.slug ORDER BY c.name`
    )
    .all();

  const window = db
    .prepare('SELECT MIN(date) AS first_night, MAX(date) AS last_night FROM availability')
    .get();

  res.json({
    cities,
    availability_window: { first_night: window.first_night, last_night: window.last_night },
  });
});

module.exports = router;
