const Wallet = require("../Models/Wallet");

const MAX_AMOUNT = 100000;

// A positive amount with at most two decimals, or null.
const parseAmount = (value) => {
  const amount = Math.round(Number(value) * 100) / 100;
  return amount > 0 && amount <= MAX_AMOUNT ? amount : null;
};

const text = (value, max) => String(value || "").trim().slice(0, max);

const WalletController = {
  getMyWallet: async (req, res) => {
    const wallet = await Wallet.getWalletByUserId(req.user.id);
    const [transactions, withdrawals] = await Promise.all([
      Wallet.getUserTransactions(req.user.id),
      Wallet.getWithdrawalRequests(req.user.id),
    ]);
    res.json({ wallet, transactions, withdrawals });
  },

  requestWithdrawal: async (req, res) => {
    const amount = parseAmount(req.body.amount);
    const method = text(req.body.method, 50);
    const accountDetails = text(req.body.account_details, 200);
    if (!amount) return res.status(400).json({ message: "Invalid amount." });
    if (!method || !accountDetails) {
      return res
        .status(400)
        .json({ message: "Please provide both withdrawal method and account details." });
    }

    const withdrawalId = await Wallet.requestWithdrawal(req.user.id, amount, method, accountDetails);
    res.json({ message: "Withdrawal request submitted successfully.", withdrawalId });
  },

  depositFunds: async (req, res) => {
    const amount = parseAmount(req.body.amount);
    const reference = text(req.body.phone, 60);
    const method = text(req.body.method, 50);
    if (!amount) return res.status(400).json({ message: "Invalid amount (maximum 100,000 EGP)." });
    if (!reference || !method) {
      return res.status(400).json({ message: "A reference and payment method are required." });
    }

    await Wallet.deposit(req.user.id, amount, method, reference);
    res.json({ message: "Wallet topped up successfully." });
  },
};

module.exports = WalletController;
