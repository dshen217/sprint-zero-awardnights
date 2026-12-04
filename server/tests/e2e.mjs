// Browser end-to-end test (Playwright, headless Chromium). Run: node tests/e2e.mjs
// Requires backend on :3001 and frontend on :5173.
import { chromium } from 'playwright';

const APP = process.env.APP_URL || 'http://localhost:5173';
const API = 'http://localhost:3001';
const email = `daniel.whitaker.${Date.now()}@example.com`;
const password = 'hyattglobalist24';
let passed = 0, failed = 0;
const consoleErrors = [];

async function step(name, fn) {
  try { await fn(); passed++; console.log(`PASS  ${name}`); }
  catch (e) { failed++; console.log(`FAIL  ${name} -- ${e.message.split('\n')[0]}`); }
}
function assert(c, msg) { if (!c) throw new Error(msg); }
const tid = (id) => `[data-testid="${id}"]`;

const browser = await chromium.launch();
const page = await browser.newPage();
page.on('console', (m) => { if (m.type() === 'error') consoleErrors.push(m.text()); });
page.on('pageerror', (e) => consoleErrors.push(e.message));

// ---------- Auth dance ----------
await step('1. Landing page renders for signed-out user', async () => {
  await page.goto(APP);
  await page.waitForSelector(tid('nav-login'));
  assert(await page.locator(tid('nav-signup')).isVisible(), 'nav-signup not visible');
  console.log('      landing h1:', (await page.locator('h1').first().innerText()).trim());
});
await step('2. nav-login -> /login, go-to-signup -> /signup', async () => {
  await page.click(tid('nav-login'));
  await page.waitForURL('**/login');
  await page.click(tid('go-to-signup'));
  await page.waitForURL('**/signup');
});
await step('3-5. Sign up fresh user -> lands on /search', async () => {
  await page.fill(tid('email-input'), email);
  await page.fill(tid('password-input'), password);
  await page.click(tid('signup-button'));
  await page.waitForURL('**/search');
});
await step('6. Product visible, header shows email + Log out', async () => {
  await page.waitForSelector(tid('city-select'));
  assert((await page.locator(tid('user-email')).innerText()) === email, 'header email mismatch');
  assert(await page.locator(tid('logout-button')).isVisible(), 'no logout button');
});
await step('6b. Reload keeps session', async () => {
  await page.reload();
  await page.waitForSelector(tid('city-select'));
  assert(page.url().endsWith('/search'), 'not on /search after reload: ' + page.url());
});
await step('6c. Signed-in user at / redirects to /search', async () => {
  await page.goto(APP + '/');
  await page.waitForURL('**/search');
});
await step('7-8. Logout -> /login, token cleared', async () => {
  await page.click(tid('logout-button'));
  await page.waitForURL('**/login');
  const tok = await page.evaluate(() => localStorage.getItem('awardnights_token'));
  assert(!tok, 'token still in localStorage');
});
await step('8b. Protected /watchlist while signed out -> /login', async () => {
  await page.goto(APP + '/watchlist');
  await page.waitForURL('**/login');
});
await step('8c. Wrong password shows "Incorrect email or password."', async () => {
  await page.fill(tid('email-input'), email);
  await page.fill(tid('password-input'), 'wrongpassword');
  await page.click(tid('login-button'));
  await page.getByText('Incorrect email or password.').waitFor();
  assert(page.url().endsWith('/login'), 'left /login');
});
await step('9-12. Login with same creds -> protected /search renders', async () => {
  await page.fill(tid('email-input'), email);
  await page.fill(tid('password-input'), password);
  await page.click(tid('login-button'));
  await page.waitForURL('**/search');
  await page.waitForSelector(tid('city-select'));
});
await step('12b. Protected /watchlist reachable when signed in', async () => {
  await page.goto(APP + '/watchlist');
  await page.getByText('Your watchlist is empty.').waitFor();
});
await step('13a. API 401 without token (fetch from browser)', async () => {
  const r = await page.evaluate(async (api) => {
    const res = await fetch(api + '/watchlist');
    return { status: res.status, body: await res.json() };
  }, API);
  assert(r.status === 401 && r.body.error === 'unauthorized' && r.body.message === 'Please log in again.', JSON.stringify(r));
});
await step('13b. Corrupted token ("expired") + reload -> back to /login', async () => {
  await page.evaluate(() => localStorage.setItem('awardnights_token', 'expired'));
  await page.goto(APP + '/watchlist');
  await page.waitForURL('**/login');
  const tok = await page.evaluate(() => localStorage.getItem('awardnights_token'));
  assert(!tok, 'bad token not cleared');
});

// ---------- Core loop ----------
async function login() {
  await page.goto(APP + '/login');
  await page.fill(tid('email-input'), email);
  await page.fill(tid('password-input'), password);
  await page.click(tid('login-button'));
  await page.waitForURL('**/search');
  await page.waitForSelector(`${tid('city-select')} option[value="tokyo"]`, { state: 'attached' });
}
async function search(cin, cout, program = '') {
  await page.selectOption(tid('city-select'), 'tokyo');
  await page.selectOption(tid('chain-select'), program);
  await page.fill(tid('check-in-input'), cin);
  await page.fill(tid('check-out-input'), cout);
  await page.click(tid('search-button'));
}

await step('14a. Login again for core loop; city select lists 6 seeded cities', async () => {
  await login();
  const opts = await page.locator(`${tid('city-select')} option`).allInnerTexts();
  assert(opts.length === 6, 'cities: ' + opts.join(','));
  const chains = await page.locator(`${tid('chain-select')} option`).allInnerTexts();
  assert(chains.join('|') === 'All chains|World of Hyatt|Marriott Bonvoy|Hilton Honors|IHG One Rewards', chains.join('|'));
  assert(await page.getByTestId('sample-data-note').isVisible(), 'no sample-data note');
});
await step('14b. Date validation: check-out == check-in', async () => {
  await search('2026-12-14', '2026-12-14');
  const t = await page.locator(tid('search-error')).innerText();
  assert(t === 'Check-out must be after check-in.', t);
  assert(await page.locator(tid('result-card')).count() === 0, 'results shown');
});
await step('14c. Date validation: check-out before check-in', async () => {
  await search('2026-12-14', '2026-12-10');
  assert((await page.locator(tid('search-error')).innerText()) === 'Check-out must be after check-in.', 'msg');
});
await step('14d. Date validation: > 14 nights', async () => {
  await search('2026-12-01', '2026-12-16');
  const t = await page.locator(tid('search-error')).innerText();
  assert(t === 'Stays are limited to 14 nights.', t);
  assert(await page.locator(tid('result-card')).count() === 0, 'results shown');
});

let savedName = '', savedId = '';
await step('14e. Search Tokyo 2026-12-14 -> 2026-12-17: result cards, 3 nightly cells each', async () => {
  await search('2026-12-14', '2026-12-17');
  await page.waitForSelector(tid('result-card'));
  assert(await page.locator(tid('search-error')).count() === 0, 'error still shown');
  const cards = page.locator(tid('result-card'));
  const n = await cards.count();
  assert(n >= 8, `only ${n} cards`);
  const labels = new Set();
  for (let i = 0; i < n; i++) {
    const card = cards.nth(i);
    const cells = await card.locator(tid('night-cell')).allInnerTexts();
    assert(cells.length === 3, `card ${i} has ${cells.length} cells`);
    for (const c of cells) assert(/(\d{1,3}(,\d{3})+ pts|Not available)$/.test(c.trim()), 'bad cell: ' + c);
    const total = (await card.locator(tid('stay-total')).innerText()).trim();
    const allAvail = cells.every((c) => !c.includes('Not available'));
    if (allAvail) {
      const sum = cells.reduce((s, c) => s + Number(c.match(/([\d,]+) pts/)[1].replace(/,/g, '')), 0);
      assert(total === `Total: ${sum.toLocaleString('en-US')} pts`, `total mismatch: ${total} vs ${sum}`);
    } else {
      const avail = cells.filter((c) => !c.includes('Not available')).length;
      assert(total === `Not bookable for full stay (${avail} of 3 nights available)`, 'note: ' + total);
    }
    const txt = await card.innerText();
    ['World of Hyatt', 'Marriott Bonvoy', 'Hilton Honors', 'IHG One Rewards'].forEach((l) => txt.includes(l) && labels.add(l));
  }
  assert(labels.size >= 3, 'chains shown: ' + [...labels]);
  console.log(`      ${n} cards, chains: ${[...labels].join(', ')}`);
});
await step('14f. Chain filter World of Hyatt -> only Hyatt cards', async () => {
  await search('2026-12-14', '2026-12-17', 'hyatt');
  await page.waitForSelector(tid('result-card'));
  const texts = await page.locator(tid('result-card')).allInnerTexts();
  assert(texts.length > 0 && texts.every((t) => t.includes('World of Hyatt')), 'non-hyatt card');
  await page.selectOption(tid('chain-select'), '');
});
await step('14g. Click Save -> button becomes "Saved" and disabled', async () => {
  await search('2026-12-14', '2026-12-17');
  await page.waitForSelector(tid('result-card'));
  const card = page.locator(tid('result-card')).first();
  savedName = (await card.locator(tid('hotel-name')).innerText()).trim();
  const btn = card.locator('[data-testid^="save-hotel-"]');
  savedId = (await btn.getAttribute('data-testid')).replace('save-hotel-', '');
  assert((await btn.innerText()).trim() === 'Save', 'initial label: ' + (await btn.innerText()));
  await btn.click();
  await page.waitForFunction((s) => document.querySelector(`[data-testid="${s}"]`)?.innerText.trim() === 'Saved', `save-hotel-${savedId}`);
  assert(await btn.isDisabled(), 'Saved button not disabled');
  console.log(`      saved: ${savedName} (hotel ${savedId})`);
});
await step('14h. Re-search same dates -> still shows "Saved"', async () => {
  await page.reload();
  await page.waitForSelector(`${tid('city-select')} option[value="tokyo"]`, { state: 'attached' });
  await search('2026-12-14', '2026-12-17');
  await page.waitForSelector(tid('result-card'));
  assert((await page.locator(tid(`save-hotel-${savedId}`)).innerText()).trim() === 'Saved', 'not Saved after re-search');
});
await step('14i. /watchlist shows the saved item', async () => {
  await page.getByRole('link', { name: 'Watchlist', exact: true }).click();
  await page.waitForURL('**/watchlist');
  await page.waitForSelector(tid('watchlist-item'));
  const items = await page.locator(tid('watchlist-item')).allInnerTexts();
  assert(items.length === 1, `${items.length} items`);
  assert(items[0].includes(savedName) && items[0].includes('2026-12-14') && items[0].includes('2026-12-17') && items[0].includes('3 nights') && items[0].includes('Tokyo, Japan'), items[0]);
  assert(/Total: [\d,]+ pts|Not bookable for full stay/.test(items[0]), 'no total/note');
});
await step('14j. Logout + login -> watchlist item persists', async () => {
  await page.click(tid('logout-button'));
  await page.waitForURL('**/login');
  await login();
  await page.goto(APP + '/watchlist');
  await page.waitForSelector(tid('watchlist-item'));
  assert((await page.locator(tid('watchlist-item')).innerText()).includes(savedName), 'item missing');
});
await step('14k. Remove -> gone, still gone after reload', async () => {
  const removeBtn = page.locator('[data-testid^="remove-item-"]').first();
  await removeBtn.click();
  await page.getByText('Your watchlist is empty.').waitFor();
  await page.reload();
  await page.getByText('Your watchlist is empty.').waitFor();
  assert(await page.locator(tid('watchlist-item')).count() === 0, 'item came back');
});
await step('14l. Demo user sees seeded watchlist items', async () => {
  await page.click(tid('logout-button'));
  await page.waitForURL('**/login');
  await page.fill(tid('email-input'), 'demo@awardnights.com');
  await page.fill(tid('password-input'), 'demo1234');
  await page.click(tid('login-button'));
  await page.waitForURL('**/search');
  await page.goto(APP + '/watchlist');
  await page.waitForSelector(tid('watchlist-item'));
  const n = await page.locator(tid('watchlist-item')).count();
  assert(n >= 2, `${n} items`);
  console.log(`      demo user has ${n} watchlist items`);
});

await browser.close();
const relevant = consoleErrors.filter((e) => !/401|Unauthorized|Failed to load resource/i.test(e));
console.log(`\nBrowser console errors (excluding expected 401s): ${relevant.length}`);
relevant.forEach((e) => console.log('   ', e));
console.log(`\n${passed}/${passed + failed} passed`);
process.exit(failed ? 1 : 0);
