require("./env");
const fs = require("fs");
const mysql = require("mysql2");

const useTls = process.env.DB_SSL === "true";

const connectionOptions = {
  host: process.env.DB_HOST || "localhost",
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || "root",
  password: process.env.DB_PASSWORD || "",
  database: process.env.DB_NAME || "rently",
  charset: "utf8mb4",
  ...(useTls && {
    ssl: {
      minVersion: "TLSv1.2",
      rejectUnauthorized: true,
      ...(process.env.DB_SSL_CA && { ca: fs.readFileSync(process.env.DB_SSL_CA) }),
    },
  }),
};

// Keep NOW() and CURRENT_TIMESTAMP in the same timezone as the Node process.
const timezoneOffset = () => {
  const minutes = -new Date().getTimezoneOffset();
  const pad = (n) => String(n).padStart(2, "0");
  const abs = Math.abs(minutes);
  return `${minutes < 0 ? "-" : "+"}${pad(Math.floor(abs / 60))}:${pad(abs % 60)}`;
};

const pool = mysql.createPool({
  ...connectionOptions,
  waitForConnections: true,
  connectionLimit: Number(process.env.DB_POOL_SIZE) || 5,
  maxIdle: 2,
  idleTimeout: 60000,
  enableKeepAlive: true,
  queueLimit: 0,
});

pool.on("connection", (connection) => {
  connection.query(`SET time_zone = '${timezoneOffset()}'`);
});

const db = pool.promise();

// Run fn inside one transaction: everything is saved, or nothing is.
db.transaction = async (fn) => {
  const connection = await db.getConnection();
  try {
    await connection.beginTransaction();
    const result = await fn(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
};

db.connectionOptions = connectionOptions;
db.timezoneOffset = timezoneOffset;

module.exports = db;
