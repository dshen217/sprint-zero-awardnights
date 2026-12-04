// API integration tests for AwardNights (MVP scope). Run: node tests/integration.test.js
// Requires the backend running on http://localhost:3001 and the seed loaded.
const BASE = process.env.API_URL || 'http://localhost:3001';
const DEMO = { email: 'demo@awardnights.com', password: 'demo1234' };
let passed = 0, failed = 0;

async function call(method, path, { token, body } = {}) {
  const headers = {};
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;
  const res = await fetch(BASE + path, { method, headers, body: body !== undefined ? JSON.stringify(body) : undefined });
  const text = await res.text();
  return { status: res.status, body: text ? JSON.parse(text) : null };
}

function check(name, cond, detail = '') {
  if (cond) { passed++; console.log(`PASS  ${name}`); }
  else { failed++; console.log(`FAIL  ${name} ${detail}`); }
}

const UNAUTH = (r) => r.status === 401 && r.body?.error === 'unauthorized' && r.body?.message === 'Please log in again.';

(async () => {
  const stamp = Date.now();
  const email = `priya.raman.${stamp}@example.com`;

  // Health
  let r = await call('GET', '/health');
  check('GET /health 200 {status:ok}', r.status === 200 && r.body.status === 'ok');

  // Signup
  r = await call('POST', '/auth/signup', { body: { email: `  ${email.toUpperCase()} `, password: 'awardnight2026' } });
  check('signup 201 with access_token + user', r.status === 201 && typeof r.body.access_token === 'string' &&
    r.body.user.email === email && Number.isInteger(r.body.user.id) && /Z$/.test(r.body.user.created_at), JSON.stringify(r.body));
  check('signup response has no user_id/password fields', !('password_hash' in (r.body.user || {})));
  const tokenA = r.body.access_token;

  r = await call('POST', '/auth/signup', { body: { email, password: 'awardnight2026' } });
  check('signup duplicate 409 email_taken', r.status === 409 && r.body.error === 'email_taken' &&
    r.body.message === 'An account with this email already exists.');
  r = await call('POST', '/auth/signup', { body: { email: `x${stamp}@example.com`, password: 'short' } });
  check('signup short password 400', r.status === 400 && r.body.error === 'validation_error' &&
    r.body.message === 'Enter a valid email and a password of at least 8 characters.');
  r = await call('POST', '/auth/signup', { body: { email: 'not-an-email', password: 'longenough1' } });
  check('signup bad email 400', r.status === 400 && r.body.error === 'validation_error');

  // Login
  r = await call('POST', '/auth/login', { body: DEMO });
  check('login demo user 200', r.status === 200 && typeof r.body.access_token === 'string' && r.body.user.email === DEMO.email);
  const tokenDemo = r.body.access_token;
  r = await call('POST', '/auth/login', { body: { email: DEMO.email, password: 'wrongpassword' } });
  check('login bad password 401 invalid_credentials', r.status === 401 && r.body.error === 'invalid_credentials' &&
    r.body.message === 'Incorrect email or password.');
  r = await call('POST', '/auth/login', { body: { email: 'nobody@example.com', password: 'whatever123' } });
  check('login unknown email 401 same message', r.status === 401 && r.body.message === 'Incorrect email or password.');
  r = await call('POST', '/auth/login', { body: { email: DEMO.email } });
  check('login missing password 400', r.status === 400 && r.body.message === 'Enter your email and password.');

  // /auth/me
  r = await call('GET', '/auth/me');
  check('/auth/me without token 401 shape', UNAUTH(r), JSON.stringify(r));
  r = await call('GET', '/auth/me', { token: 'expired' });
  check('/auth/me invalid token 401 shape', UNAUTH(r));
  r = await call('GET', '/auth/me', { token: tokenA });
  check('/auth/me valid token 200', r.status === 200 && r.body.user.email === email);

  // Cities
  r = await call('GET', '/cities');
  check('/cities without token 401', UNAUTH(r));
  r = await call('GET', '/cities', { token: tokenA });
  const names = r.body.cities?.map((c) => c.name) || [];
  check('/cities 200, 6 cities sorted by name', r.status === 200 && names.length === 6 &&
    JSON.stringify(names) === JSON.stringify([...names].sort()), JSON.stringify(names));
  const win = r.body.availability_window;
  check('/cities availability_window present', win && /^\d{4}-\d{2}-\d{2}$/.test(win.first_night) && /^\d{4}-\d{2}-\d{2}$/.test(win.last_night), JSON.stringify(win));

  // Search validation
  const S = (q) => call('GET', `/search?${q}`, { token: tokenA });
  r = await call('GET', '/search?city=tokyo&check_in=2026-12-14&check_out=2026-12-17');
  check('/search without token 401', UNAUTH(r));
  r = await S('city=tokyo&check_in=2026-12-14');
  check('/search missing check_out 400', r.status === 400 && r.body.message === 'city, check_in and check_out are required.');
  r = await S('city=tokyo&check_in=2026-13-40&check_out=2026-12-17');
  check('/search malformed date 400', r.status === 400 && r.body.message === 'city, check_in and check_out are required.');
  r = await S('city=tokyo&check_in=2026-12-17&check_out=2026-12-17');
  check('/search checkout == checkin 400', r.status === 400 && r.body.message === 'Check-out must be after check-in.');
  r = await S('city=tokyo&check_in=2026-12-01&check_out=2026-12-16');
  check('/search 15 nights 400', r.status === 400 && r.body.message === 'Stays are limited to 14 nights.');
  r = await S('city=tokyo&check_in=2026-12-01&check_out=2026-12-15');
  check('/search 14 nights 200', r.status === 200 && r.body.nights === 14);
  r = await S('city=tokyo&check_in=2026-12-14&check_out=2026-12-17&program=accor');
  check('/search unknown program 400', r.status === 400 && r.body.message === 'Unknown program.');
  r = await S('city=atlantis&check_in=2026-12-14&check_out=2026-12-17');
  check('/search unknown city 404', r.status === 404 && r.body.error === 'not_found' && r.body.message === 'City not found.');

  // Search happy path
  r = await S('city=tokyo&check_in=2026-12-14&check_out=2026-12-17');
  const res = r.body.results || [];
  check('/search tokyo 200 envelope', r.status === 200 && r.body.city.slug === 'tokyo' && r.body.nights === 3 && r.body.program === null);
  check('/search returns every Tokyo hotel', res.length >= 8, `got ${res.length}`);
  check('/search results span >= 3 chains', new Set(res.map((x) => x.hotel.program)).size >= 3);
  const shapeOk = res.every((x) => x.nightly.length === 3 && x.nightly.every((n) => n.points === null || Number.isInteger(n.points)) &&
    x.available_nights === x.nightly.filter((n) => n.points !== null).length &&
    x.fully_available === (x.available_nights === 3) &&
    (x.fully_available ? x.total_points === x.nightly.reduce((s, n) => s + n.points, 0) : x.total_points === null) &&
    'saved_watchlist_id' in x && x.hotel.program_name && x.hotel.city?.slug === 'tokyo' &&
    x.nightly.map((n) => n.date).join() === '2026-12-14,2026-12-15,2026-12-16');
  check('/search result shape + pricing math', shapeOk);
  let sortOk = true;
  for (let i = 1; i < res.length; i++) {
    const a = res[i - 1], b = res[i];
    if (a.fully_available !== b.fully_available) { if (!a.fully_available) sortOk = false; continue; }
    if (a.fully_available) {
      if (a.total_points > b.total_points || (a.total_points === b.total_points && a.hotel.name.localeCompare(b.hotel.name) > 0)) sortOk = false;
    } else if (a.available_nights < b.available_nights || (a.available_nights === b.available_nights && a.hotel.name.localeCompare(b.hotel.name) > 0)) sortOk = false;
  }
  check('/search sort order (full by total asc, then nights desc, name)', sortOk);

  for (const p of ['hyatt', 'marriott', 'hilton', 'ihg']) {
    r = await S(`city=tokyo&check_in=2026-12-14&check_out=2026-12-17&program=${p}`);
    check(`/search chain filter ${p}`, r.status === 200 && r.body.program === p && r.body.results.length > 0 &&
      r.body.results.every((x) => x.hotel.program === p));
  }
  r = await S('city=tokyo&check_in=2027-06-01&check_out=2027-06-04');
  check('/search outside window -> all null, not error', r.status === 200 && r.body.results.every((x) => x.nightly.every((n) => n.points === null) && x.total_points === null));

  // Watchlist
  const hotelId = res[0].hotel.id;
  const W = { hotel_id: hotelId, check_in: '2026-12-14', check_out: '2026-12-17' };
  r = await call('GET', '/watchlist');
  check('/watchlist without token 401', UNAUTH(r));
  r = await call('GET', '/watchlist', { token: tokenA });
  check('/watchlist new user empty', r.status === 200 && Array.isArray(r.body.items) && r.body.items.length === 0);
  r = await call('POST', '/watchlist', { token: tokenA, body: W });
  check('POST /watchlist 201 full item', r.status === 201 && Number.isInteger(r.body.id) && r.body.hotel.id === hotelId &&
    r.body.nights === 3 && r.body.nightly.length === 3 && 'total_points' in r.body && /Z$/.test(r.body.created_at) && !('user_id' in r.body), JSON.stringify(r.body));
  const itemId = r.body.id;
  r = await call('POST', '/watchlist', { token: tokenA, body: W });
  check('POST /watchlist duplicate 200 same id', r.status === 200 && r.body.id === itemId);
  r = await call('GET', '/watchlist', { token: tokenA });
  check('GET /watchlist has exactly 1 item', r.body.items.length === 1 && r.body.items[0].id === itemId);
  r = await S('city=tokyo&check_in=2026-12-14&check_out=2026-12-17');
  check('/search saved_watchlist_id reflects save', r.body.results.find((x) => x.hotel.id === hotelId).saved_watchlist_id === itemId);
  r = await call('GET', `/watchlist/${itemId}`, { token: tokenA });
  check('GET /watchlist/:id 200 unwrapped', r.status === 200 && r.body.id === itemId);
  r = await call('POST', '/watchlist', { token: tokenA, body: { hotel_id: hotelId, check_in: '2026-12-14' } });
  check('POST /watchlist missing field 400', r.status === 400 && r.body.message === 'hotel_id, check_in and check_out are required.');
  r = await call('POST', '/watchlist', { token: tokenA, body: { ...W, check_out: '2026-12-10' } });
  check('POST /watchlist checkout before checkin 400', r.status === 400 && r.body.message === 'Check-out must be after check-in.');
  r = await call('POST', '/watchlist', { token: tokenA, body: { ...W, check_out: '2027-01-14' } });
  check('POST /watchlist > 14 nights 400', r.status === 400 && r.body.message === 'Stays are limited to 14 nights.');
  r = await call('POST', '/watchlist', { token: tokenA, body: { ...W, hotel_id: 999999 } });
  check('POST /watchlist unknown hotel 404', r.status === 404 && r.body.message === 'Hotel not found.');

  // Ownership: demo user's items are invisible to user A, and vice versa
  r = await call('GET', '/watchlist', { token: tokenDemo });
  check('demo user has seeded watchlist items', r.status === 200 && r.body.items.length >= 2, `got ${r.body.items?.length}`);
  const sorted = r.body.items.every((x, i, a) => i === 0 || a[i - 1].created_at >= x.created_at);
  check('GET /watchlist newest first', sorted);
  const demoItem = r.body.items[0].id;
  r = await call('GET', `/watchlist/${demoItem}`, { token: tokenA });
  check("GET other user's item 404", r.status === 404 && r.body.message === 'Watchlist item not found.');
  r = await call('DELETE', `/watchlist/${demoItem}`, { token: tokenA });
  check("DELETE other user's item 404", r.status === 404);
  r = await call('GET', `/watchlist/${demoItem}`, { token: tokenDemo });
  check("other user's item still exists after attempted delete", r.status === 200);

  // Delete
  r = await call('DELETE', `/watchlist/${itemId}`, { token: tokenA });
  check('DELETE /watchlist/:id 204', r.status === 204 && r.body === null);
  r = await call('DELETE', `/watchlist/${itemId}`, { token: tokenA });
  check('DELETE again 404', r.status === 404);
  r = await call('GET', '/watchlist', { token: tokenA });
  check('watchlist empty after delete', r.body.items.length === 0);

  console.log(`\n${passed}/${passed + failed} passed`);
  process.exit(failed ? 1 : 0);
})().catch((e) => { console.error(e); process.exit(1); });
