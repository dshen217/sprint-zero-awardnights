// POST /auth/signup, POST /auth/login, GET /auth/me
const express = require('express');
const bcrypt = require('bcryptjs');
const { db } = require('../db');
const { signToken, requireAuth } = require('../auth');
const { nowTimestamp } = require('../dates');

const router = express.Router();
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function publicUser(user) {
  return { id: user.id, email: user.email, created_at: user.created_at };
}

function normaliseEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

router.post('/signup', (req, res) => {
  const email = normaliseEmail(req.body?.email);
  const password = req.body?.password;

  if (!EMAIL_RE.test(email) || typeof password !== 'string' || password.length < 8) {
    return res.status(400).json({
      error: 'validation_error',
      message: 'Enter a valid email and a password of at least 8 characters.',
    });
  }

  if (db.prepare('SELECT id FROM users WHERE email = ?').get(email)) {
    return res
      .status(409)
      .json({ error: 'email_taken', message: 'An account with this email already exists.' });
  }

  const passwordHash = bcrypt.hashSync(password, 10);
  const createdAt = nowTimestamp();
  const result = db
    .prepare('INSERT INTO users (email, password_hash, created_at) VALUES (?, ?, ?)')
    .run(email, passwordHash, createdAt);

  const user = { id: Number(result.lastInsertRowid), email, created_at: createdAt };
  res.status(201).json({ access_token: signToken(user), user: publicUser(user) });
});

router.post('/login', (req, res) => {
  const email = normaliseEmail(req.body?.email);
  const password = req.body?.password;

  if (!email || typeof password !== 'string' || !password) {
    return res
      .status(400)
      .json({ error: 'validation_error', message: 'Enter your email and password.' });
  }

  const user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user || !bcrypt.compareSync(password, user.password_hash)) {
    return res
      .status(401)
      .json({ error: 'invalid_credentials', message: 'Incorrect email or password.' });
  }

  res.json({ access_token: signToken(user), user: publicUser(user) });
});

router.get('/me', requireAuth, (req, res) => {
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.userId);
  res.json({ user: publicUser(user) });
});

module.exports = router;
