const express = require("express");
const router = express.Router();
const rentalRequestsController = require("../../Controllers/Rentals/RentalRequests.Controller");
const authMiddleware = require("../../middleware/authMiddleware");

// All routes are protected
router.use(authMiddleware);

router.post("/", authMiddleware.blockDemoAdmin, rentalRequestsController.createRequest);
router.get("/buyer", rentalRequestsController.getMyRequests);
router.get("/seller", rentalRequestsController.getReceivedRequests);
router.get("/all", authMiddleware.adminOnly, rentalRequestsController.getAllRequests);
router.put("/:id/status", rentalRequestsController.updateRequestStatus);

module.exports = router;
