// Token signing and the "must be logged in" middleware.
const jwt = require('jsonwebtoken');
const { db } = require('./db');

const JWT_SECRET = process.env.JWT_SECRET || 'sprint-zero-dev-secret';

function signToken(user) {
  return jwt.sign({ sub: String(user.id), email: user.email }, JWT_SECRET, {
    algorithm: 'HS256',
    expiresIn: '7d',
  });
}

function unauthorized(res) {
  return res.status(401).json({ error: 'unauthorized', message: 'Please log in again.' });
}

// Checks the Bearer token and sets req.userId. Rejects with 401 otherwise.
function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');
  if (scheme !== 'Bearer' || !token) return unauthorized(res);

  try {
    const payload = jwt.verify(token, JWT_SECRET, { algorithms: ['HS256'] });
    const user = db.prepare('SELECT id FROM users WHERE id = ?').get(Number(payload.sub));
    if (!user) return unauthorized(res);
    req.userId = user.id;
    next();
  } catch (err) {
    return unauthorized(res);
  }
}

module.exports = { signToken, requireAuth };
