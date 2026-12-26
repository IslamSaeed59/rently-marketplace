const express = require("express");
const router = express.Router();
const { getDashboardStats } = require("../../Controllers/Admin/AdminStats.Controller");
const authMiddleware = require("../../middleware/authMiddleware");

router.get("/stats", authMiddleware, authMiddleware.adminOnly, getDashboardStats);

module.exports = router;
