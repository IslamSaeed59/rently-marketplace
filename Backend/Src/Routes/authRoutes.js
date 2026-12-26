const express = require("express");
const router = express.Router();
const authController = require("../Controllers/authController");
const authMiddleware = require("../middleware/authMiddleware");
const rateLimits = require("../middleware/rateLimits");
const { kycMode } = require("../../Config/env");

router.post("/register", rateLimits.otp, authController.register);
router.post("/verify-otp", rateLimits.auth, authController.verifyOtp);
router.post("/login", rateLimits.auth, authController.login);
router.post("/demo-login", authController.demoLogin);
router.post("/google-login", rateLimits.auth, authController.googleLogin);
router.post("/forgot-password", rateLimits.otp, authController.forgotPassword);
router.post("/reset-password", rateLimits.auth, authController.resetPassword);

if (kycMode === "ocr") {
  // Real flow: OCR on the uploaded card. Needs Python with EasyOCR and OpenCV.
  const idUpload = require("../middleware/idUpload");
  const { verifyId } = require("../Controllers/idVerificationController");
  router.post(
    "/verify-id",
    authMiddleware,
    idUpload.fields([
      { name: "id_front", maxCount: 1 },
      { name: "id_back", maxCount: 1 },
    ]),
    verifyId,
  );
} else {
  // Demo flow: no file or ID number is read, so none can be stored.
  const { simulateVerification } = require("../Controllers/idVerificationController");
  router.post("/verify-id", authMiddleware, simulateVerification);
}

module.exports = router;
