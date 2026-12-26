const dotenv = require("dotenv");

dotenv.config({ quiet: true });

// Rental dates are Egyptian wall-clock times, wherever the server runs.
process.env.TZ = process.env.APP_TIMEZONE || "Africa/Cairo";

const list = (value) =>
  (value || "")
    .split(",")
    .map((item) => item.trim().replace(/\/$/, ""))
    .filter(Boolean);

const env = {
  port: Number(process.env.PORT) || 9000,
  isProduction: process.env.NODE_ENV === "production",
  clientOrigins: list(process.env.CLIENT_URL || "http://localhost:5173"),
  jwtSecret: process.env.JWT_SECRET,
  googleClientId: process.env.GOOGLE_CLIENT_ID,
  // "demo": simulated verification, nothing is stored. "ocr": the Python OCR flow.
  kycMode: process.env.KYC_MODE === "ocr" ? "ocr" : "demo",
  // "demo": the sign-up code is shown on screen. "smtp": the code is emailed.
  otpMode: process.env.OTP_MODE === "smtp" ? "smtp" : "demo",
  // Wipe everything and reload the seed data this often. 0 turns it off.
  demoResetHours: Number(process.env.DEMO_RESET_HOURS) || 0,
};

if (!env.jwtSecret || env.jwtSecret.length < 32) {
  throw new Error("JWT_SECRET is missing or shorter than 32 characters.");
}

module.exports = env;
