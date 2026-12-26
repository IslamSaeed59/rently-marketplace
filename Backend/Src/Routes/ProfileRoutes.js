const express = require("express");
const router = express.Router();
const {
  getProfile,
  updateProfile,
  changePassword,
  uploadImage,
} = require("../Controllers/ProfileController");
const profileUpload = require("../middleware/profileUpload");
const authMiddleware = require("../middleware/authMiddleware");
const rateLimits = require("../middleware/rateLimits");

// Apply authentication middleware to verify user identity
router.use(authMiddleware); 
router.get("/", getProfile);
router.put("/", authMiddleware.blockDemoAccounts, updateProfile);
router.put("/change-password", authMiddleware.blockDemoAccounts, changePassword);
router.post(
  "/upload-image",
  authMiddleware.blockDemoAccounts,
  rateLimits.uploads,
  profileUpload.single("profile_image"),
  uploadImage,
);

module.exports = router;
