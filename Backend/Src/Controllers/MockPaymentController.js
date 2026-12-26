const Rental = require("../Models/Rental/Rentals");
const Wallet = require("../Models/Wallet");
const { uploadFiles } = require("../../Config/cloudinary");

// Payments are simulated with wallet balances. No payment provider is called.
const MockPaymentController = {
  payForRental: async (req, res) => {
    await Wallet.payForRental(req.body.rental_request_id, req.user.id);
    res.json({ message: "Payment successful. Funds are held in escrow safely." });
  },

  confirmReturn: async (req, res) => {
    const rental = await Rental.findById(req.body.rental_id);
    if (!rental) return res.status(404).json({ message: "Rental not found" });
    if (rental.seller_id !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ message: "Only the seller can confirm item return" });
    }

    await Wallet.confirmReturn(rental.id);
    res.json({
      message:
        "Item return confirmed! Rental fee released to you, and security deposit refunded to the buyer.",
    });
  },

  reportRentalIssue: async (req, res) => {
    const reason = String(req.body.reason || "").trim().slice(0, 2000);
    if (!reason) return res.status(400).json({ message: "Reason is required to report an issue." });

    const rental = await Rental.findById(req.body.rental_id);
    if (!rental) return res.status(404).json({ message: "Rental not found" });
    if (rental.seller_id !== req.user.id) {
      return res.status(403).json({ message: "Only the seller can report an issue." });
    }
    if (rental.payment_status !== "held_in_escrow") {
      return res.status(400).json({ message: "Funds are not in escrow." });
    }

    const imageUrls = await uploadFiles(req.files, "issues");
    await Wallet.reportRentalIssue(rental.id, reason, imageUrls);
    res.json({
      message:
        "Issue reported. Your rental fee has been released to your wallet, and the security deposit is held for admin review.",
    });
  },

  resolveRentalDispute: async (req, res) => {
    const { rental_id, amountToSeller, amountToBuyer, adminNotes } = req.body;
    if (!rental_id || amountToSeller === undefined || amountToBuyer === undefined) {
      return res.status(400).json({ message: "Missing required fields." });
    }
    await Wallet.resolveDispute(
      rental_id,
      Number(amountToSeller),
      Number(amountToBuyer),
      String(adminNotes || "Resolved by Admin").replace(/\s*\n\s*/g, " ").slice(0, 1000),
    );
    res.json({ message: "Dispute resolved successfully." });
  },
};

module.exports = MockPaymentController;
