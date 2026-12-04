// AwardNights API — Express on port 3001.
const express = require('express');
const cors = require('cors');
const { db, createSchema } = require('./db');

createSchema();

const app = express();
app.use(cors({ origin: 'http://localhost:5173' }));
app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok' }));
app.use('/auth', require('./routes/auth'));
app.use('/cities', require('./routes/cities'));
app.use('/search', require('./routes/search'));
app.use('/watchlist', require('./routes/watchlist'));

// Unknown routes
app.use((req, res) => {
  res.status(404).json({ error: 'not_found', message: 'Not found.' });
});

// Malformed JSON bodies and unexpected errors
app.use((err, req, res, next) => {
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'validation_error', message: 'Request body must be valid JSON.' });
  }
  console.error(err);
  res.status(500).json({ error: 'server_error', message: 'Something went wrong.' });
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => {
  console.log(`AwardNights API running at http://localhost:${PORT}`);
  const { n } = db.prepare('SELECT COUNT(*) AS n FROM hotels').get();
  if (n === 0) console.log('No hotel data yet. Run `npm run seed` to load sample data.');
});
