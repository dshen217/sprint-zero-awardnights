// Opens the SQLite database (server/data.db) and creates the tables if missing.
const path = require('path');
const Database = require('better-sqlite3');

const db = new Database(path.join(__dirname, 'data.db'));
db.pragma('journal_mode = WAL');

function createSchema() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS cities (
      slug TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      country TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS hotels (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      program TEXT NOT NULL,
      brand TEXT NOT NULL,
      city_slug TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS availability (
      hotel_id INTEGER NOT NULL,
      date TEXT NOT NULL,
      points INTEGER NOT NULL,
      PRIMARY KEY (hotel_id, date)
    );

    CREATE TABLE IF NOT EXISTS watchlist_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL,
      hotel_id INTEGER NOT NULL,
      check_in TEXT NOT NULL,
      check_out TEXT NOT NULL,
      created_at TEXT NOT NULL
    );

    CREATE UNIQUE INDEX IF NOT EXISTS watchlist_unique_stay
      ON watchlist_items (user_id, hotel_id, check_in, check_out);
  `);
}

module.exports = { db, createSchema };
