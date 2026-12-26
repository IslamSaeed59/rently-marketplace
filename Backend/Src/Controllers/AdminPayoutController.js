const Wallet = require("../Models/Wallet");

// Admin access is checked in PaymentRoutes.
const AdminPayoutController = {
  getAllWithdrawals: async (req, res) => {
    const demoOnly = req.user.isDemoAdmin;
    const { status, search } = req.query;
    const [withdrawals, stats] = await Promise.all([
      Wallet.getAllWithdrawals({ status, search, demoOnly }),
      Wallet.getWithdrawalStats({ demoOnly }),
    ]);
    res.json({ withdrawals, stats });
  },

  approveWithdrawal: async (req, res) => {
    const notes = String(req.body?.admin_notes || "Transfer successful").slice(0, 1000);
    if (!(await Wallet.approveWithdrawal(req.params.id, notes))) {
      return res.status(404).json({ message: "No pending withdrawal request found." });
    }
    res.json({ message: "Withdrawal approved successfully." });
  },

  rejectWithdrawal: async (req, res) => {
    const notes = String(req.body?.admin_notes || "").trim().slice(0, 1000);
    if (!notes) return res.status(400).json({ message: "Admin notes required for rejection." });
    if (!(await Wallet.rejectWithdrawal(req.params.id, notes))) {
      return res.status(404).json({ message: "No pending withdrawal request found." });
    }
    res.json({ message: "Withdrawal rejected and amount refunded to user." });
  },
};

module.exports = AdminPayoutController;
