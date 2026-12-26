const { rateLimit } = require("express-rate-limit");

const limiter = (minutes, limit, message, extra = {}) =>
  rateLimit({
    windowMs: minutes * 60 * 1000,
    limit,
    standardHeaders: "draft-8",
    legacyHeaders: false,
    message: { message },
    ...extra,
  });

module.exports = {
  general: limiter(1, 300, "Too many requests. Please slow down."),
  // Only failed attempts count, so normal logins are never blocked.
  auth: limiter(15, 20, "Too many attempts. Please try again in 15 minutes.", {
    skipSuccessfulRequests: true,
  }),
  otp: limiter(60, 10, "Too many codes requested. Please try again later."),
  ai: limiter(1, 10, "Too many messages. Please wait a minute."),
  uploads: limiter(60, 40, "Too many uploads. Please try again later."),
};
