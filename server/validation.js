// Validation for a check-in / check-out pair, shared by /search and /watchlist.
const { isValidDate, daysBetween } = require('./dates');

const MAX_NIGHTS = 14;

// Returns an error message, or null if the dates are fine.
// `requiredMessage` is used when a field is missing or malformed.
function validateStay(checkIn, checkOut, requiredMessage) {
  if (!isValidDate(checkIn) || !isValidDate(checkOut)) return requiredMessage;
  const nights = daysBetween(checkIn, checkOut);
  if (nights <= 0) return 'Check-out must be after check-in.';
  if (nights > MAX_NIGHTS) return 'Stays are limited to 14 nights.';
  return null;
}

function validationError(res, message) {
  return res.status(400).json({ error: 'validation_error', message });
}

module.exports = { validateStay, validationError };
