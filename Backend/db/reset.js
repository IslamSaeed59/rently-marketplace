// Creates the tables, loads the demo data and, when DEMO_RESET_HOURS is set,
// restores that data on a schedule and whenever seed.sql changes.
//
//   npm run db:reset -- --yes    delete ALL data and load the seed again
const crypto = require("crypto");
const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");
const pool = require("../Config/db");
const { demoResetHours } = require("../Config/env");
const { deleteAllUploads } = require("../Config/cloudinary");

const HOUR = 60 * 60 * 1000;

// Children before parents, so foreign keys are never broken.
const TABLES = [
  "withdrawal_requests", "transactions", "wallets", "notifications", "messages",
  "conversations", "reviews", "booking_blackout", "rentals", "rental_requests",
  "favorites", "product_reviews", "product_availability", "product_images",
  "products", "categories", "otps", "profiles", "users",
];

const readStatements = (file) =>
  fs
    .readFileSync(path.join(__dirname, file), "utf8")
    .replace(/\r\n/g, "\n")
    .replace(/^--.*$/gm, "")
    .split(/;\s*(?:\n|$)/)
    .map((statement) => statement.trim())
    .filter(Boolean);

// Line endings differ between Windows and the server, so they do not count.
const seedVersion = () =>
  crypto
    .createHash("sha256")
    .update(fs.readFileSync(path.join(__dirname, "seed.sql"), "utf8").replace(/\r\n/g, "\n"))
    .digest("hex");

const createDatabaseIfMissing = async () => {
  try {
    await pool.query("SELECT 1");
  } catch (error) {
    if (error.code !== "ER_BAD_DB_ERROR") throw error;
    const { database, ...options } = pool.connectionOptions;
    const connection = await mysql.createConnection(options);
    await connection.query("CREATE DATABASE IF NOT EXISTS ?? CHARACTER SET utf8mb4", [database]);
    await connection.end();
  }
};

const resetData = async () => {
  await pool.transaction(async (db) => {
    for (const table of TABLES) await db.query(`DELETE FROM ${table}`);
    for (const statement of readStatements("seed.sql")) await db.query(statement);
    await db.query("REPLACE INTO app_meta (name, value) VALUES ('last_reset', ?), ('seed_version', ?)", [
      Date.now(),
      seedVersion(),
    ]);
  });
};

const prepareDatabase = async () => {
  await createDatabaseIfMissing();
  const [ready] = await pool.query("SHOW TABLES LIKE 'app_meta'");
  if (ready.length === 0) {
    for (const statement of readStatements("schema.sql")) await pool.query(statement);
  }
  const [[{ total }]] = await pool.query("SELECT COUNT(*) AS total FROM users");
  if (total === 0) {
    await resetData();
    console.log("Loaded the demo data.");
  }
};

const resetIfDue = async (io) => {
  const [rows] = await pool.query("SELECT name, value FROM app_meta");
  const meta = Object.fromEntries(rows.map(({ name, value }) => [name, value]));
  const isRecent = Date.now() - Number(meta.last_reset || 0) < demoResetHours * HOUR;
  if (isRecent && meta.seed_version === seedVersion()) return;

  await resetData();
  io.disconnectSockets(true);
  await deleteAllUploads().catch((error) =>
    console.error("Could not delete old uploads:", error.message || error.error?.message),
  );
  console.log("Demo data was reset.");
};

const startDemoReset = async (io) => {
  await prepareDatabase();
  if (demoResetHours <= 0) return;

  const run = () =>
    resetIfDue(io).catch((error) => console.error("Demo reset failed:", error.message));
  await run();
  setInterval(run, HOUR).unref();
};

module.exports = { startDemoReset };

if (require.main === module) {
  if (!process.argv.includes("--yes")) {
    console.error("This deletes ALL data. Run it again with: npm run db:reset -- --yes");
    process.exit(1);
  }
  prepareDatabase()
    .then(resetData)
    .then(() => console.log("Database reset to the demo data."))
    .catch((error) => {
      console.error("Reset failed:", error.message);
      process.exitCode = 1;
    })
    .finally(() => pool.end());
}
