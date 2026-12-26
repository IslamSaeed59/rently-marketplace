const env = require("./Config/env");
const http = require("http");
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const { Server } = require("socket.io");

const pool = require("./Config/db");
const corsOptions = require("./Config/cors");
const socketHandler = require("./Src/Socket/socketHandler");
const { startDemoReset } = require("./db/reset");
const rateLimits = require("./Src/middleware/rateLimits");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { cors: corsOptions });

app.set("io", io);
app.set("trust proxy", 1); // Render sits behind one proxy

app.use(helmet({ crossOriginResourcePolicy: { policy: "cross-origin" } }));
app.use(cors(corsOptions));
app.use(express.json({ limit: "100kb" }));

app.get("/", (req, res) => res.json({ name: "Rently API", health: "/health" }));

app.get("/health", async (req, res) => {
  try {
    await pool.query("SELECT 1");
    res.json({ status: "ok", database: "ok", uptime: Math.round(process.uptime()) });
  } catch (error) {
    console.error("Health check failed:", error.code || error.message);
    res.status(503).json({ status: "error", database: "unreachable" });
  }
});

app.use("/api", rateLimits.general);
app.use("/api/auth", require("./Src/Routes/authRoutes"));
app.use("/api/profile", require("./Src/Routes/ProfileRoutes"));
app.use("/api/categories", require("./Src/Routes/Categories/CategoriesRoutes"));
app.use("/api/users", require("./Src/Routes/UserRoutes"));
app.use("/api/products", require("./Src/Routes/products/ProductsRoutes"));
app.use("/api/rental-requests", require("./Src/Routes/Rentals/RentalRequestsRoutes"));
app.use("/api/rentals", require("./Src/Routes/Rentals/RentalsRoutes"));
app.use("/api/availability", require("./Src/Routes/Rentals/AvailabilityRoutes"));
app.use("/api/favorites", require("./Src/Routes/FavoriteRoutes"));
app.use("/api/chat", require("./Src/Routes/ChatRoutes"));
app.use("/api/notifications", require("./Src/Routes/notificationRoutes"));
app.use("/api/admin", require("./Src/Routes/Admin/AdminStatsRoutes"));
app.use("/api/ai", require("./Src/Routes/aiRoutes"));
app.use("/api/payments", require("./Src/Routes/PaymentRoutes"));
app.use("/api/reviews", require("./Src/Routes/ProductReviewRoutes"));

app.use((req, res) => res.status(404).json({ message: "Not found" }));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.name === "MulterError") {
    const message =
      error.code === "LIMIT_FILE_SIZE" ? "The image is too large." : "Too many images.";
    return res.status(400).json({ message });
  }
  const status = error.status || 500;
  if (status >= 500) console.error(`${req.method} ${req.path}:`, error);
  res.status(status).json({
    message: error.status ? error.message : "Internal server error",
  });
});

socketHandler(io);

const start = async () => {
  await startDemoReset(io);
  server.listen(env.port, () => console.log(`Rently API listening on port ${env.port}`));
};

start().catch((error) => {
  console.error("Could not start the server:", error.message);
  process.exit(1);
});
