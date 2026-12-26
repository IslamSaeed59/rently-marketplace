const jwt = require("jsonwebtoken");
const pool = require("../../Config/db");
const { jwtSecret } = require("../../Config/env");

const signToken = (user) =>
  jwt.sign({ userId: user.id }, jwtSecret, { expiresIn: "5h" });

// Resolve a token to the current user row, or null. Role is always read from
// the database, never trusted from the token or the client.
const getUserFromToken = async (token) => {
  let payload;
  try {
    payload = jwt.verify(token, jwtSecret, { algorithms: ["HS256"] });
  } catch {
    return null;
  }

  // After a demo reset an id can be reused, so a token must not be older than
  // the account it points to.
  const [rows] = await pool.query(
    `SELECT id, Firstname, LastName, Email, role, is_demo FROM users
     WHERE id = ? AND UNIX_TIMESTAMP(created_at) <= ?`,
    [payload.userId, payload.iat + 5],
  );
  if (rows.length === 0) return null;

  const user = rows[0];
  return {
    ...user,
    userId: user.id,
    isAdmin: user.role === "admin" || user.role === "demo_admin",
    isDemoAdmin: user.role === "demo_admin",
    isDemo: Boolean(user.is_demo),
  };
};

const readToken = (req) => {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
};

const authMiddleware = async (req, res, next) => {
  const token = readToken(req);
  if (!token) {
    return res.status(401).json({ message: "No token provided, authorization denied" });
  }

  const user = await getUserFromToken(token);
  if (!user) {
    return res.status(401).json({ message: "Token is not valid or expired" });
  }

  req.user = user;
  next();
};

const optionalAuth = async (req, res, next) => {
  const token = readToken(req);
  if (token) req.user = (await getUserFromToken(token)) || undefined;
  next();
};

const adminOnly = (req, res, next) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ message: "Admin access required" });
  }
  next();
};

// The public demo admin can look at everything but change nothing.
const adminWrite = (req, res, next) => {
  if (!req.user.isAdmin) {
    return res.status(403).json({ message: "Admin access required" });
  }
  if (req.user.isDemoAdmin) {
    return res.status(403).json({ message: "The demo admin account is read-only." });
  }
  next();
};

const blockDemoAdmin = (req, res, next) => {
  if (req.user.isDemoAdmin) {
    return res.status(403).json({ message: "The demo admin account is read-only." });
  }
  next();
};

const blockDemoAccounts = (req, res, next) => {
  if (req.user.isDemo) {
    return res.status(403).json({ message: "This is disabled for the shared demo accounts." });
  }
  next();
};

module.exports = authMiddleware;
Object.assign(module.exports, {
  signToken,
  getUserFromToken,
  optionalAuth,
  adminOnly,
  adminWrite,
  blockDemoAdmin,
  blockDemoAccounts,
});
