const pool = require("../../Config/db");

const COMMISSION_PERCENTAGE = 10;

const badRequest = (message) => {
  const error = new Error(message);
  error.status = 400;
  return error;
};

const toMoney = (value) => Math.round(Number(value) * 100) / 100;

const INSERT_WALLET = `INSERT INTO wallets (user_id, available_balance, pending_balance)
  VALUES (?, 0, 0) ON DUPLICATE KEY UPDATE user_id = user_id`;

// Every function below that takes `db` must run inside pool.transaction().
const lockWallet = async (db, userId) => {
  await db.query(INSERT_WALLET, [userId]);
  const [rows] = await db.query("SELECT * FROM wallets WHERE user_id = ? FOR UPDATE", [userId]);
  return rows[0];
};

const lockPlatformWallet = async (db) => {
  const [admins] = await db.query("SELECT id FROM users WHERE role = 'admin' ORDER BY id LIMIT 1");
  if (admins.length === 0) throw new Error("No platform admin account exists.");
  return lockWallet(db, admins[0].id);
};

const lockRental = async (db, where, value) => {
  const [rows] = await db.query(
    `SELECT r.*, p.seller_id FROM rentals r JOIN products p ON r.product_id = p.id
     WHERE ${where} = ? FOR UPDATE`,
    [value],
  );
  if (rows.length === 0) {
    const error = new Error("Rental not found");
    error.status = 404;
    throw error;
  }
  return rows[0];
};

const changeBalance = (db, wallet, { available = 0, pending = 0 }) =>
  db.query(
    `UPDATE wallets SET available_balance = available_balance + ?,
     pending_balance = pending_balance + ? WHERE id = ?`,
    [available, pending, wallet.id],
  );

const log = (db, wallet, type, amount, description, referenceId = null) =>
  db.query(
    "INSERT INTO transactions (wallet_id, type, amount, description, reference_id) VALUES (?, ?, ?, ?, ?)",
    [wallet.id, type, amount, description, referenceId],
  );

// Pay the seller their fee minus commission, and the platform its commission.
const payOutFee = async (db, rental, sellerNote, platformNote) => {
  const fee = toMoney(rental.total_price);
  const deposit = toMoney(rental.deposit_paid || 0);
  const commission = toMoney((fee * COMMISSION_PERCENTAGE) / 100);
  const sellerAmount = toMoney(fee - commission);

  const seller = await lockWallet(db, rental.seller_id);
  await changeBalance(db, seller, { available: sellerAmount, pending: -toMoney(fee + deposit) });
  await log(db, seller, "escrow_release", sellerAmount, sellerNote, rental.id);

  const platform = await lockPlatformWallet(db);
  await changeBalance(db, platform, { available: commission });
  await log(db, platform, "commission_earned", commission, platformNote, rental.id);

  return { seller, commission, deposit };
};

const releaseEscrow = async (db, rental) => {
  if (rental.payment_status !== "held_in_escrow") {
    throw badRequest("Funds are not currently in escrow or already released.");
  }

  const { seller, commission, deposit } = await payOutFee(
    db,
    rental,
    "Rental income released",
    "Commission earned from rental",
  );
  await log(db, seller, "commission_deduction", commission, "Platform commission deduction", rental.id);

  if (deposit > 0) {
    const buyer = await lockWallet(db, rental.buyer_id);
    await changeBalance(db, buyer, { available: deposit });
    await log(db, buyer, "deposit_escrow", deposit, "Security deposit refunded", rental.id);
  }

  await db.query(
    `UPDATE rentals SET commission_amount = ?, commission_percentage = ?,
     payment_status = 'released_to_lessor', status = 'returned' WHERE id = ?`,
    [commission, COMMISSION_PERCENTAGE, rental.id],
  );
};

const Wallet = {
  getWalletByUserId: async (userId) => {
    await Wallet.autoReleaseEscrow(userId);
    await pool.query(INSERT_WALLET, [userId]);
    const [rows] = await pool.query("SELECT * FROM wallets WHERE user_id = ?", [userId]);
    return rows[0];
  },

  // Release escrow for this seller's rentals that have ended without a dispute.
  autoReleaseEscrow: async (sellerId) => {
    const [ended] = await pool.query(
      `SELECT r.id FROM rentals r JOIN products p ON r.product_id = p.id
       WHERE p.seller_id = ? AND r.payment_status = 'held_in_escrow'
       AND r.dispute_status = 'none' AND r.end_datetime <= NOW()`,
      [sellerId],
    );
    for (const { id } of ended) {
      try {
        await pool.transaction(async (db) => releaseEscrow(db, await lockRental(db, "r.id", id)));
      } catch (error) {
        // Another request may have released it first.
        if (error.status !== 400) console.error("Auto-release error:", error.message);
      }
    }
  },

  // Simulated top-up. No real money is involved anywhere in this project.
  deposit: (userId, amount, method, reference) =>
    pool.transaction(async (db) => {
      const wallet = await lockWallet(db, userId);
      if (Number(wallet.available_balance) + amount > 1000000) {
        throw badRequest("The demo wallet is limited to 1,000,000 EGP.");
      }
      await changeBalance(db, wallet, { available: amount });
      await log(db, wallet, "deposit_escrow", amount, `Wallet top-up via ${method} (${reference})`);
    }),

  // Buyer pays: fee + deposit move from the buyer into escrow.
  payForRental: (rentalRequestId, buyerId) =>
    pool.transaction(async (db) => {
      const rental = await lockRental(db, "r.rental_request_id", rentalRequestId);
      if (rental.buyer_id !== buyerId) {
        const error = new Error("You are not authorized");
        error.status = 403;
        throw error;
      }
      if (rental.payment_status !== "pending") throw badRequest("Rental is already paid.");

      const amount = toMoney(Number(rental.total_price) + Number(rental.deposit_paid || 0));
      const buyer = await lockWallet(db, buyerId);
      if (Number(buyer.available_balance) < amount) {
        throw badRequest("Insufficient wallet balance. Please top up your wallet.");
      }
      await changeBalance(db, buyer, { available: -amount });
      await log(db, buyer, "payment_out", amount, "Payment for rental (Held in escrow)", rental.id);

      const seller = await lockWallet(db, rental.seller_id);
      await changeBalance(db, seller, { pending: amount });
      await log(db, seller, "deposit_escrow", amount, "Incoming escrow for rental", rental.id);

      await db.query("UPDATE rentals SET payment_status = 'held_in_escrow' WHERE id = ?", [rental.id]);
    }),

  // Seller got the item back safely.
  confirmReturn: (rentalId) =>
    pool.transaction(async (db) => releaseEscrow(db, await lockRental(db, "r.id", rentalId))),

  // Seller reports damage: the fee is released, the deposit stays locked.
  reportRentalIssue: (rentalId, reason, imageUrls = []) =>
    pool.transaction(async (db) => {
      const rental = await lockRental(db, "r.id", rentalId);
      if (rental.payment_status !== "held_in_escrow") throw badRequest("Funds are not in escrow.");

      const { commission } = await payOutFee(
        db,
        rental,
        "Partial release: Rental fee (Disputed)",
        "Commission from disputed rental",
      );
      const fullReason =
        imageUrls.length > 0 ? `${reason}\n__IMAGES__:${JSON.stringify(imageUrls)}` : reason;
      await db.query(
        `UPDATE rentals SET dispute_status = 'pending_resolution', dispute_reason = ?,
         dispute_opened_at = CURRENT_TIMESTAMP, payment_status = 'disputed',
         commission_amount = ? WHERE id = ?`,
        [fullReason, commission, rentalId],
      );
    }),

  // Admin splits the locked deposit between seller and buyer.
  resolveDispute: (rentalId, amountToSeller, amountToBuyer, adminNotes) =>
    pool.transaction(async (db) => {
      const rental = await lockRental(db, "r.id", rentalId);
      if (rental.dispute_status !== "pending_resolution") {
        throw badRequest("Rental is not in a disputed state.");
      }
      const deposit = toMoney(rental.deposit_paid || 0);
      if (
        !(amountToSeller >= 0) ||
        !(amountToBuyer >= 0) ||
        toMoney(amountToSeller + amountToBuyer) !== deposit
      ) {
        throw badRequest(`The two amounts must add up to the deposit (${deposit} EGP).`);
      }

      if (amountToSeller > 0) {
        const seller = await lockWallet(db, rental.seller_id);
        await changeBalance(db, seller, { available: amountToSeller });
        await log(db, seller, "escrow_release", amountToSeller, "Dispute resolution: Damage compensation", rentalId);
      }
      if (amountToBuyer > 0) {
        const buyer = await lockWallet(db, rental.buyer_id);
        await changeBalance(db, buyer, { available: amountToBuyer });
        await log(db, buyer, "deposit_escrow", amountToBuyer, "Dispute resolution: Deposit refund", rentalId);
      }

      const note = `\nAdmin Resolution: ${adminNotes}\n__SELLER_AWARD__:${amountToSeller}\n__BUYER_REFUND__:${amountToBuyer}`;
      await db.query(
        `UPDATE rentals SET dispute_status = 'resolved', notes = CONCAT(COALESCE(notes, ''), ?),
         payment_status = 'released_to_lessor', status = 'returned' WHERE id = ?`,
        [note, rentalId],
      );
    }),

  requestWithdrawal: (userId, amount, method, accountDetails) =>
    pool.transaction(async (db) => {
      const wallet = await lockWallet(db, userId);
      if (Number(wallet.available_balance) < amount) {
        throw badRequest("Insufficient available balance.");
      }
      // Deduct now so the same money cannot be withdrawn twice.
      await changeBalance(db, wallet, { available: -amount });
      const [result] = await db.query(
        "INSERT INTO withdrawal_requests (user_id, amount, method, account_details, status) VALUES (?, ?, ?, ?, 'pending')",
        [userId, amount, method, accountDetails],
      );
      await log(db, wallet, "withdrawal", amount, "Withdrawal request created", result.insertId);
      return result.insertId;
    }),

  getUserTransactions: async (userId) => {
    const [rows] = await pool.query(
      `SELECT t.* FROM transactions t JOIN wallets w ON t.wallet_id = w.id
       WHERE w.user_id = ? ORDER BY t.created_at DESC, t.id DESC`,
      [userId],
    );
    return rows;
  },

  getWithdrawalRequests: async (userId) => {
    const [rows] = await pool.query(
      "SELECT * FROM withdrawal_requests WHERE user_id = ? ORDER BY created_at DESC",
      [userId],
    );
    return rows;
  },

  // Admin: all withdrawal requests. demoOnly limits them to the seeded accounts.
  getAllWithdrawals: async ({ status, search, demoOnly }) => {
    const conditions = [];
    const params = [];
    if (demoOnly) conditions.push("u.is_demo = 1");
    if (status && status !== "all") {
      conditions.push("w.status = ?");
      params.push(String(status));
    }
    if (search) {
      conditions.push(
        "(u.Firstname LIKE ? OR u.LastName LIKE ? OR u.Email LIKE ? OR w.account_details LIKE ?)",
      );
      params.push(...Array(4).fill(`%${search}%`));
    }
    const [rows] = await pool.query(
      `SELECT w.*, u.Firstname, u.LastName, u.Email
       FROM withdrawal_requests w JOIN users u ON w.user_id = u.id
       ${conditions.length ? `WHERE ${conditions.join(" AND ")}` : ""}
       ORDER BY w.created_at DESC`,
      params,
    );
    return rows;
  },

  getWithdrawalStats: async ({ demoOnly }) => {
    const [rows] = await pool.query(
      `SELECT w.status, COUNT(*) as count, SUM(w.amount) as total_amount
       FROM withdrawal_requests w JOIN users u ON w.user_id = u.id
       ${demoOnly ? "WHERE u.is_demo = 1" : ""} GROUP BY w.status`,
    );
    return rows;
  },

  // The amount was already deducted when it was requested.
  approveWithdrawal: async (withdrawalId, adminNotes) => {
    const [result] = await pool.query(
      "UPDATE withdrawal_requests SET status = 'approved', admin_notes = ? WHERE id = ? AND status = 'pending'",
      [adminNotes, withdrawalId],
    );
    return result.affectedRows > 0;
  },

  rejectWithdrawal: (withdrawalId, adminNotes) =>
    pool.transaction(async (db) => {
      const [requests] = await db.query(
        "SELECT * FROM withdrawal_requests WHERE id = ? AND status = 'pending' FOR UPDATE",
        [withdrawalId],
      );
      if (requests.length === 0) return false;
      const request = requests[0];

      await db.query(
        "UPDATE withdrawal_requests SET status = 'rejected', admin_notes = ? WHERE id = ?",
        [adminNotes, withdrawalId],
      );
      const wallet = await lockWallet(db, request.user_id);
      await changeBalance(db, wallet, { available: Number(request.amount) });
      await log(db, wallet, "withdrawal", request.amount, "Withdrawal rejected (Refunded to wallet)", withdrawalId);
      return true;
    }),
};

module.exports = Wallet;
