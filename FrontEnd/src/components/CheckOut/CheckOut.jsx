import React, { useState } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { toast } from "react-toastify";
import {
  ChevronLeft,
  Calendar,
  Clock,
  CreditCard,
  ShieldCheck,
  Info,
  ArrowRight,
  MapPin,
  CheckCircle2,
  Wallet,
} from "lucide-react";
import { createRentalRequest } from "../../server/ProductsApi";
import { getWalletData } from "../../server/Api";
import { getImageUrl } from "../../config";
import { formatMoney } from "../../utils/product";

const CheckOut = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { 
    product, 
    rentalDates, 
    pickupTime, 
    returnTime, 
    rentalType, 
    paymentMethod, 
    totalPrice,
    startDateTime,
    endDateTime
  } = location.state || {};

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [walletBalance, setWalletBalance] = useState(null);

  React.useEffect(() => {
    const fetchWallet = async () => {
      try {
        const data = await getWalletData();
        setWalletBalance(data.wallet.available_balance);
      } catch (error) {
        console.error("Error fetching wallet:", error);
      }
    };
    fetchWallet();
  }, []);

  const totalAmount = Number(totalPrice) + Number(product?.deposit_amount || 0);
  const hasEnoughBalance = walletBalance !== null && walletBalance >= totalAmount;

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="w-20 h-20 bg-tint rounded-full flex items-center justify-center mb-6">
          <Info size={40} className="text-muted" />
        </div>
        <h1 className="text-2xl font-bold text-navy mb-2">Nothing to book yet</h1>
        <p className="text-muted mb-8 max-w-md">
          It seems like you reached this page directly. Please go back to the product details to start a booking.
        </p>
        <Link 
          to="/" 
          className="bg-navy text-white font-bold py-3 px-8 rounded-xl hover:opacity-90 transition-opacity"
        >
          Back to Home
        </Link>
      </div>
    );
  }

  const formatToMySQL = (dateStr) => {
    const date = new Date(dateStr);
    const pad = (num) => num.toString().padStart(2, '0');
    return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())} ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
  };

  const handleConfirmBooking = async () => {
    setIsSubmitting(true);
    try {
      const payload = {
        product_id: product.id,
        start_datetime: formatToMySQL(startDateTime),
        end_datetime: formatToMySQL(endDateTime),
        rental_type: rentalType,
        total_price: Number(totalPrice) + Number(product.deposit_amount || 0),
        payment_method: paymentMethod,
      };

      await createRentalRequest(payload);
      toast.success("Booking request sent successfully!");
      navigate("/profile/my-rentals");
    } catch (error) {
      toast.error(error.message || "Failed to confirm booking");
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const mainImage = getImageUrl(product.images?.[0]?.image_url);

  return (
    <div className="min-h-screen bg-surface pb-20">
      {/* Header */}
      <div className="bg-white border-b border-line">
        <div className="page py-4 flex items-center gap-4">
          <button 
            onClick={() => navigate(-1)}
            aria-label="Back to the product"
            className="p-2.5 hover:bg-surface rounded-full"
          >
            <ChevronLeft size={24} className="text-navy" />
          </button>
          <h1 className="text-xl font-bold text-navy">Review your request</h1>
        </div>
      </div>

      <div className="page py-8">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Left Column: Details */}
          <div className="flex-1 space-y-8">
            {/* Trip Details */}
            <section>
              <h2 className="text-2xl font-bold text-navy mb-6">Your rental</h2>
              
              <div className="space-y-6">
                {/* Dates */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-navy mb-1">Dates</h3>
                    <p className="text-muted text-sm">
                      {formatDate(rentalDates.start)} 
                      {rentalDates.end && ` - ${formatDate(rentalDates.end)}`}
                    </p>
                  </div>
                  <button onClick={() => navigate(-1)} className="text-navy font-bold text-sm underline hover:text-navy">
                    Edit
                  </button>
                </div>

                {/* Times */}
                {rentalType === "hourly" && (
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-navy mb-1">Time</h3>
                      <p className="text-muted text-sm">
                        Pick-up: {pickupTime} • Return: {returnTime}
                      </p>
                    </div>
                    <button onClick={() => navigate(-1)} className="text-navy font-bold text-sm underline hover:text-navy">
                      Edit
                    </button>
                  </div>
                )}

                {/* Rental type */}
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="font-bold text-navy mb-1">Rental type</h3>
                    <p className="text-muted text-sm capitalize">
                      {rentalType}
                    </p>
                  </div>
                </div>
              </div>
            </section>

            <hr className="border-line" />

            {/* Payment */}
            <section>
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold text-navy">Payment</h2>
              </div>
              
              <div className="bg-white border border-line rounded-2xl p-6 flex items-center gap-4 shadow-sm">
                <div className="w-12 h-12 bg-surface rounded-xl flex items-center justify-center text-navy">
                  <Wallet size={24} className="text-violet-deep" />
                </div>
                <div>
                  <h4 className="font-bold text-navy">
                    Rently wallet
                  </h4>
                  <p className="text-sm text-muted">You pay after the owner accepts. The money stays in escrow until the item is back.</p>
                </div>
                <div className="ml-auto">
                  <CheckCircle2 size={20} className="text-green-500" />
                </div>
              </div>
            </section>

            <hr className="border-line" />
            
            {/* Seller info & Safety */}
            <section className="bg-tint rounded-2xl p-6">
              <div className="flex gap-4">
                <div className="text-violet-deep flex-shrink-0">
                  <ShieldCheck size={28} />
                </div>
                <div>
                  <h4 className="font-bold text-navy mb-1">What happens next</h4>
                  <p className="text-sm text-muted leading-relaxed">
                    The owner sees your request and accepts or declines it. Once it is accepted, you pay from My rentals.
                  </p>
                </div>
              </div>
            </section>

            {/* Wallet Balance Warning */}
            {walletBalance !== null && !hasEnoughBalance && (
              <section className="bg-orange-50 rounded-2xl p-6 border border-orange-100">
                <div className="flex gap-4">
                  <div className="text-orange-600 flex-shrink-0">
                    <Info size={28} />
                  </div>
                  <div>
                    <h4 className="font-bold text-orange-900 mb-1">Not enough in your wallet</h4>
                    <p className="text-sm text-orange-900 leading-relaxed">
                      Your current balance is <strong>{formatMoney(walletBalance)}</strong>. 
                      You will need to top up your wallet with at least <strong>{formatMoney(totalAmount - walletBalance)}</strong> 
                      more to pay for this rental once the seller accepts your request.
                    </p>
                    <Link to="/profile/wallet" className="inline-block mt-3 text-sm font-bold underline hover:text-orange-900">
                      Top up now
                    </Link>
                  </div>
                </div>
              </section>
            )}
          </div>

          {/* Right Column: Price Summary Card */}
          <div className="w-full lg:w-[400px]">
            <div className="bg-white border border-line rounded-3xl p-6 sticky top-28">
              {/* Product Info */}
              <div className="flex gap-4 mb-8">
                <div className="w-24 h-24 bg-surface rounded-xl overflow-hidden flex-shrink-0 border border-line p-2">
                  <img 
                    src={mainImage} 
                    alt={product.name} 
                    className="w-full h-full object-contain mix-blend-multiply"
                  />
                </div>
                <div className="flex flex-col justify-center">
                  <p className="text-xs font-bold text-muted mb-1">
                    {product.category_name}
                  </p>
                  <h3 className="font-bold text-navy leading-tight">
                    {product.name}
                  </h3>
                  <div className="flex items-center gap-1 mt-1">
                    <MapPin size={12} className="text-muted" />
                    <span className="text-xs text-muted">{product.location}</span>
                  </div>
                </div>
              </div>

              <hr className="border-line mb-6" />

              {/* Price Breakdown */}
              <h4 className="text-lg font-bold text-navy mb-4">Price details</h4>
              <div className="space-y-4 mb-8">
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Rental fee ({rentalType})</span>
                  <span className="font-bold text-navy">{formatMoney(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted">Refundable deposit</span>
                  <span className="font-bold text-navy">{formatMoney(product.deposit_amount)}</span>
                </div>
              </div>

              <hr className="border-line mb-6" />

              <div className="flex justify-between items-center mb-8">
                <span className="text-lg font-bold text-navy">Total</span>
                <span className="text-2xl font-bold text-navy">
                  {formatMoney(totalAmount)}
                </span>
              </div>

              {/* Final Button */}
              <button
                onClick={handleConfirmBooking}
                disabled={isSubmitting || (walletBalance !== null && !hasEnoughBalance)}
                className={`w-full font-bold py-4 rounded-2xl flex items-center justify-center gap-3 transition-all active:scale-[0.98] ${
                  isSubmitting || (walletBalance !== null && !hasEnoughBalance)
                    ? "bg-line text-muted cursor-not-allowed" 
                    : "bg-navy text-white hover:opacity-90 shadow-lg"
                }`}
              >
                {isSubmitting ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Processing...
                  </>
                ) : (
                  <>
                    {walletBalance !== null && !hasEnoughBalance ? "Not enough balance" : "Send request"}
                    <ArrowRight size={20} />
                  </>
                )}
              </button>

              <p className="text-center text-xs text-muted mt-6 px-4">
                By clicking the button above, you agree to our <Link to="/terms-of-use" className="underline">terms of use</Link>.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckOut;
