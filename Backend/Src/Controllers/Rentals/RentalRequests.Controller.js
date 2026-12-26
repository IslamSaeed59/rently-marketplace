const RentalRequest = require("../../Models/Rental/RentalRequests");
const Product = require("../../Models/products/Products");
const BookingBlackout = require("../../Models/Rental/Booking");
const Rental = require("../../Models/Rental/Rentals");
const Notification = require("../../Models/notifications/Notification");
const Wallet = require("../../Models/Wallet");
const pool = require("../../../Config/db");
const { quoteRental } = require("../../utils/rentalPrice");

const conflict = () => {
  const error = new Error("These dates are already booked.");
  error.status = 409;
  return error;
};

const createRequest = async (req, res) => {
  try {
    const {
      product_id,
      start_datetime,
      end_datetime,
      rental_type,
    } = req.body;
    const buyer_id = req.user.userId || req.user.id;

    const product = await Product.findById(product_id);
    if (!product || !product.is_active || !product.is_available) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (product.seller_id === buyer_id) {
      return res
        .status(400)
        .json({ message: "You cannot rent your own product" });
    }

    const quote = quoteRental(product, req.body);
    if (await BookingBlackout.checkOverlap(product_id, start_datetime, end_datetime)) {
      throw conflict();
    }

    const requestId = await RentalRequest.create({
      product_id,
      buyer_id,
      seller_id: product.seller_id,
      start_datetime,
      end_datetime,
      rental_type,
      total_price: quote.total,
      payment_method: "wallet",
    });

    // Send notification to Seller
    try {
      const notificationData = {
        user_id: product.seller_id,
        sender_id: buyer_id,
        type: "rental_request",
        message: `New rental request for your product: ${product.name}`,
        related_id: requestId,
      };
      const notifId = await Notification.create(notificationData);

      // Emit real-time notification
      const io = req.app.get("io");
      io.to(`user_${product.seller_id}`).emit("new_notification", {
        ...notificationData,
        id: notifId,
        sender_name: req.user.Firstname,
        created_at: new Date(),
      });
    } catch (e) {
      console.error("Failed to send notification:", e);
    }

    res
      .status(201)
      .json({ message: "Rental request submitted successfully", requestId });
  } catch (error) {
    if (error.status) throw error;
    console.error("Create Request Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getMyRequests = async (req, res) => {
  try {
    const buyer_id = req.user.userId || req.user.id;
    const requests = await RentalRequest.findByBuyerId(buyer_id);
    res.status(200).json(requests);
  } catch (error) {
    console.error("Get My Requests Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getReceivedRequests = async (req, res) => {
  try {
    const seller_id = req.user.userId || req.user.id;
    
    // Auto-release any completed rentals for this seller before fetching
    await Wallet.autoReleaseEscrow(seller_id);

    const requests = await RentalRequest.findBySellerId(seller_id);
    res.status(200).json(requests);
  } catch (error) {
    console.error("Get Received Requests Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body; // accepted, rejected, cancelled_by_buyer
    const userId = req.user.userId || req.user.id;

    const request = await RentalRequest.findById(id);
    if (!request) {
      return res.status(404).json({ message: "Rental request not found" });
    }

    // The buyer can cancel; the seller can accept or reject. Nothing else.
    const allowed = {
      cancelled_by_buyer: request.buyer_id,
      accepted: request.seller_id,
      rejected: request.seller_id,
    };
    if (!Object.hasOwn(allowed, status)) {
      return res.status(400).json({ message: "Invalid status" });
    }
    if (allowed[status] !== userId) {
      return res.status(403).json({ message: "Not authorized to update this request" });
    }

    const success = await pool.transaction(async (db) => {
      // Lock the product row so two overlapping requests cannot both be accepted.
      const [[product]] = await db.query(
        "SELECT deposit_amount FROM products WHERE id = ? FOR UPDATE",
        [request.product_id],
      );
      if (!(await RentalRequest.updateStatus(id, status, db))) return false;
      if (status !== "accepted") return true;

      const { product_id, start_datetime, end_datetime } = request;
      if (await BookingBlackout.checkOverlap(product_id, start_datetime, end_datetime, db)) {
        throw conflict();
      }

      // The request total includes the deposit, so split them again here.
      const depositPaid = Math.min(
        Number(product.deposit_amount || 0),
        Number(request.total_price),
      );
      const rentalId = await Rental.create(
        {
          product_id,
          buyer_id: request.buyer_id,
          start_datetime,
          end_datetime,
          rental_type: request.rental_type,
          total_price: Number(request.total_price) - depositPaid,
          deposit_paid: depositPaid,
          rental_request_id: request.id,
          payment_method: request.payment_method,
          payment_status: "pending",
        },
        db,
      );
      await BookingBlackout.create(
        { product_id, start_datetime, end_datetime, rental_id: rentalId },
        db,
      );
      return true;
    });

    if (success) {
      // Notify the other side
      try {
        const recipientId =
          status === "cancelled_by_buyer" ? request.seller_id : request.buyer_id;
        const notificationData = {
          user_id: recipientId,
          sender_id: userId,
          type: `request_${status}`,
          message:
            status === "cancelled_by_buyer"
              ? `The rental request for ${request.product_name} was cancelled`
              : `Your rental request for ${request.product_name} has been ${status}`,
          related_id: id,
        };
        const notifId = await Notification.create(notificationData);

        // Emit real-time notification
        const io = req.app.get("io");
        io.to(`user_${recipientId}`).emit("new_notification", {
          ...notificationData,
          id: notifId,
          sender_name: "System",
          created_at: new Date(),
        });
      } catch (e) {
        console.error("Failed to send status notification:", e);
      }

      res.status(200).json({ message: `Request ${status} successfully` });
    } else {
      res.status(400).json({ message: "This request was already answered." });
    }
  } catch (error) {
    if (error.status) throw error;
    console.error("Update Request Status Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllRequests = async (req, res) => {
  try {
    const requests = await RentalRequest.findAll({ demoOnly: req.user.isDemoAdmin });
    res.status(200).json(requests);
  } catch (error) {
    console.error("Get All Requests Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  createRequest,
  getMyRequests,
  getReceivedRequests,
  updateRequestStatus,
  getAllRequests,
};
