const express = require("express");
const router = express.Router();
const { chatWithAI } = require("../Controllers/AI/AiChat.Controller");
const rateLimits = require("../middleware/rateLimits");

router.post("/chat", rateLimits.ai, chatWithAI);

module.exports = router;
