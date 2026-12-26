const { clientOrigins } = require("./env");

// Shared by Express and Socket.io.
module.exports = {
  origin: (origin, callback) => {
    // Requests without an Origin header (health checks, curl) are not browsers.
    callback(null, !origin || clientOrigins.includes(origin));
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
};
