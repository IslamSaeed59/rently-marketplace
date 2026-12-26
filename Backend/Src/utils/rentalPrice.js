// Prices are always worked out here from the product row. The total shown in the
// browser is only a preview.
const PATTERN = /^(\d{4})-(\d{2})-(\d{2}) (\d{2}):(\d{2}):(\d{2})$/;
const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

// Wall-clock time as a number, so daylight saving never changes a price.
const parseWallClock = (value) => {
  const match = PATTERN.exec(String(value || ""));
  if (!match) return null;
  const [year, month, day, hour, minute, second] = match.slice(1).map(Number);
  const time = Date.UTC(year, month - 1, day, hour, minute, second);
  const isRealDate =
    new Date(time).toISOString().slice(0, 19).replace("T", " ") === match[0];
  return isRealDate ? time : null;
};

const RATES = {
  hourly: { column: "price_per_hour", units: ({ hours }) => Math.max(1, Math.ceil(hours)) },
  daily: { column: "price_per_day", units: ({ days }) => days },
  weekly: { column: "price_per_week", units: ({ days }) => Math.ceil(days / 7) },
  monthly: { column: "price_per_month", units: ({ days }) => Math.ceil(days / 30) },
};

const fail = (message) => {
  const error = new Error(message);
  error.status = 400;
  throw error;
};

const quoteRental = (product, { start_datetime, end_datetime, rental_type }) => {
  const start = parseWallClock(start_datetime);
  const end = parseWallClock(end_datetime);
  if (start === null || end === null) fail("Please choose valid rental dates.");
  if (end <= start) fail("The return time must be after the pick-up time.");

  const now = new Date();
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  if (start < today) fail("The rental cannot start in the past.");
  if (end - start > 366 * DAY) fail("Rentals are limited to one year.");

  const rate = RATES[rental_type];
  const unitPrice = rate ? Number(product[rate.column]) : 0;
  if (!(unitPrice > 0)) fail("This product is not offered for that rental type.");

  const startDay = Math.floor(start / DAY);
  const endDay = Math.floor(end / DAY);
  const units = rate.units({ hours: (end - start) / HOUR, days: endDay - startDay + 1 });

  const fee = Math.round(unitPrice * units * 100) / 100;
  const deposit = Number(product.deposit_amount) || 0;
  return { fee, deposit, total: Math.round((fee + deposit) * 100) / 100 };
};

module.exports = { quoteRental };
