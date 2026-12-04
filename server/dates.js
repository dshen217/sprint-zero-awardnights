// Plain calendar-date helpers. Dates are "YYYY-MM-DD" strings with no time zone.
// Arithmetic is done in UTC so there is never any daylight-saving drift.

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

function toUTC(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
}

function fromUTC(ms) {
  return new Date(ms).toISOString().slice(0, 10);
}

// True if the string is a real calendar date like "2026-12-14".
function isValidDate(value) {
  return typeof value === 'string' && DATE_RE.test(value) && fromUTC(toUTC(value)) === value;
}

function addDays(dateStr, n) {
  return fromUTC(toUTC(dateStr) + n * 86400000);
}

function daysBetween(from, to) {
  return Math.round((toUTC(to) - toUTC(from)) / 86400000);
}

// 0 = Sunday ... 5 = Friday, 6 = Saturday
function dayOfWeek(dateStr) {
  return new Date(toUTC(dateStr)).getUTCDay();
}

// Today's date on this machine's local calendar.
function today() {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
}

// ISO 8601 UTC timestamp without milliseconds, e.g. "2026-11-30T18:04:11Z".
function nowTimestamp(date = new Date()) {
  return date.toISOString().replace(/\.\d{3}Z$/, 'Z');
}

module.exports = { isValidDate, addDays, daysBetween, dayOfWeek, today, nowTimestamp };
