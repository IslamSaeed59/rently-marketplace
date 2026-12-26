const express = require("express");
const MockPaymentController = require("../Controllers/MockPaymentController");
const WalletController = require("../Controllers/WalletController");
const AdminPayoutController = require("../Controllers/AdminPayoutController");
const authMiddleware = require("../middleware/authMiddleware");
const rateLimits = require("../middleware/rateLimits");
const issueUpload = require("../middleware/issueUpload");

const router = express.Router();
const { adminOnly, adminWrite, blockDemoAdmin } = authMiddleware;

router.use(authMiddleware);

// 1. Mock Payment Routes (Buyer)
router.post("/pay", blockDemoAdmin, MockPaymentController.payForRental);
router.post("/confirm-return", blockDemoAdmin, MockPaymentController.confirmReturn);
router.post("/report-issue", blockDemoAdmin, rateLimits.uploads, issueUpload.array("issue_images", 4), MockPaymentController.reportRentalIssue);
router.post("/resolve-dispute", adminWrite, MockPaymentController.resolveRentalDispute);

// 2. Wallet Routes (Lessor/User)
router.get("/wallet", WalletController.getMyWallet);
router.post("/wallet/withdraw", blockDemoAdmin, WalletController.requestWithdrawal);
router.post("/wallet/deposit", blockDemoAdmin, WalletController.depositFunds);

// 3. Admin Payout Routes
router.get("/admin/withdrawals", adminOnly, AdminPayoutController.getAllWithdrawals);
router.post("/admin/withdrawals/:id/approve", adminWrite, AdminPayoutController.approveWithdrawal);
router.post("/admin/withdrawals/:id/reject", adminWrite, AdminPayoutController.rejectWithdrawal);

// End of routes
module.exports = router;
