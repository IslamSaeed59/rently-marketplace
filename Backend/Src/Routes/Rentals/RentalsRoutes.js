const express = require("express");
const router = express.Router();
const rentalsController = require("../../Controllers/Rentals/Rentals.Controller");
const authMiddleware = require("../../middleware/authMiddleware");
const rateLimits = require("../../middleware/rateLimits");
const deliveryUpload = require("../../middleware/deliveryUpload");

// All routes are protected
router.use(authMiddleware);

router.post("/", authMiddleware.blockDemoAdmin, rentalsController.createRental);
router.get("/buyer", rentalsController.getMyRentals);
router.get("/seller", rentalsController.getSellerRentals);
router.get("/:id", rentalsController.getRentalById);
router.put("/:id/status", authMiddleware.blockDemoAdmin, rentalsController.updateRentalStatus);
router.put("/:id/payment", authMiddleware.adminWrite, rentalsController.updatePaymentStatus);
router.put("/:id/confirm-delivery", rateLimits.uploads, deliveryUpload.array("photos", 5), rentalsController.confirmDelivery);

module.exports = router;
