import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { 
  Search, 
  Calendar, 
  Clock, 
  ChevronDown, 
  Trash2, 
  ArrowRight,
  Filter,
  Package,
  AlertCircle,
  Timer,
  CheckCircle2,
  XCircle,
  History
} from "lucide-react";
import { toast } from "react-toastify";
import { getMyRequests, updateRequestStatus, confirmDelivery } from "../../server/ProductsApi";
import { getAllCategories, payForRental } from "../../server/Api";
import Swal from "sweetalert2";
import { getImageUrl } from "../../config";

const MyRentals = () => {
  const [rentals, setRentals] = useState([]);
  const [categories, setCategories] = useState(["ALL"]);
  const [filteredRentals, setFilteredRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [sortBy, setSortBy] = useState("latest");
  const [activeTab, setActiveTab] = useState("all");

  const [isDeliveryModalOpen, setIsDeliveryModalOpen] = useState(false);
  const [selectedRentalForDelivery, setSelectedRentalForDelivery] = useState(null);
  const [deliveryPhotos, setDeliveryPhotos] = useState([]);
  const [isSubmittingDelivery, setIsSubmittingDelivery] = useState(false);

  useEffect(() => {
    fetchInitialData();
    const interval = setInterval(fetchRentals, 5000); // Background refresh every 5s
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    applyFilters();
  }, [rentals, searchQuery, selectedCategory, sortBy, activeTab]);

  const fetchInitialData = async () => {
    setLoading(true);
    try {
      const [requestsData, categoriesData] = await Promise.all([
        getMyRequests(),
        getAllCategories()
      ]);
      setRentals(requestsData);
      
      // Get all main categories (no parent_id)
      const mainCats = categoriesData.filter(c => !c.parent_id);
      setCategories([{ id: "ALL", name: "All Products" }, ...mainCats]);
    } catch (error) {
      console.error("Fetch initial data error:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRentals = async () => {
    try {
      const data = await getMyRequests();
      setRentals(data);
    } catch (error) {
      console.error("Fetch rentals error:", error);
    }
  };

  const getRentalStatus = (rental) => {
    const status = rental.request_status;
    if (status === "pending") return { label: "Pending Approval", color: "amber", icon: <Timer size={14} /> };
    if (status === "rejected") return { label: "Declined", color: "red", icon: <XCircle size={14} /> };
    if (status === "cancelled_by_buyer") return { label: "Cancelled", color: "gray", icon: <XCircle size={14} /> };
    
    if (status === "accepted") {
      const now = new Date();
      const start = new Date(rental.start_datetime);
      const end = new Date(rental.end_datetime);

      // New: Check if paid first
      if (rental.payment_status !== "held_in_escrow" && rental.payment_status !== "released_to_lessor") {
        return { label: "Payment Required", color: "amber", icon: <Timer size={14} /> };
      }

      if (rental.delivery_status !== "confirmed") {
        return { label: "Awaiting Delivery", color: "amber", icon: <Package size={14} /> };
      }

      if (now < start) return { label: "Starting Soon", color: "blue", icon: <Calendar size={14} /> };
      if (now >= start && now <= end) return { label: "Active Now", color: "green", icon: <CheckCircle2 size={14} /> };
      if (now > end) return { label: "Completed", color: "purple", icon: <History size={14} /> };
    }
    return { label: status, color: "gray", icon: null };
  };

  const calculateTimeDisplay = (rental) => {
    const now = new Date();
    const start = new Date(rental.start_datetime);
    const end = new Date(rental.end_datetime);

    if (rental.request_status !== "accepted") return null;

    if (now < start) {
      const diff = start - now;
      return { text: `Starts in ${formatTimeDiff(diff)}`, subtext: "Preparation Phase", progress: 0 };
    }
    
    if (now >= start && now <= end) {
      const total = end - start;
      const elapsed = now - start;
      const remaining = end - now;
      const percentage = Math.max(2, Math.min(100, Math.round((elapsed / total) * 100)));
      return { text: `${formatTimeDiff(remaining)} left`, subtext: "Return on " + end.toLocaleDateString(), progress: percentage };
    }

    return { text: "Rental Ended", subtext: "Please leave a review", progress: 100 };
  };

  const formatTimeDiff = (ms) => {
    const hours = Math.floor(ms / (1000 * 60 * 60));
    const days = Math.floor(hours / 24);
    if (days > 0) return `${days}d ${hours % 24}h`;
    const mins = Math.floor((ms / (1000 * 60)) % 60);
    return `${hours}h ${mins}m`;
  };

  const applyFilters = () => {
    let result = [...rentals];

    // Tab Filter
    if (activeTab === "active") {
      result = result.filter(r => {
        const status = getRentalStatus(r);
        return status.label === "Active Now" || status.label === "Starting Soon";
      });
    } else if (activeTab === "pending") {
      result = result.filter(r => r.request_status === "pending");
    } else if (activeTab === "history") {
      result = result.filter(r => r.request_status === "rejected" || r.request_status === "cancelled_by_buyer" || (r.request_status === "accepted" && new Date() > new Date(r.end_datetime)));
    }

    // Category Filter
    if (selectedCategory !== "ALL") {
      result = result.filter(r => r.category_id?.toString() === selectedCategory.toString());
    }

    // Search Filter
    if (searchQuery) {
      result = result.filter(r => 
        r.product_name?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sorting
    if (sortBy === "latest") result.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
    else if (sortBy === "price-low") result.sort((a, b) => a.total_price - b.total_price);
    else if (sortBy === "price-high") result.sort((a, b) => b.total_price - a.total_price);

    setFilteredRentals(result);
  };

  const handleCancelRequest = async (id) => {
    const result = await Swal.fire({
      title: 'Are you sure?',
      text: "You want to cancel this request?",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#EF4444',
      cancelButtonColor: '#050F2A',
      confirmButtonText: 'Yes, cancel it!'
    });
    
    if (result.isConfirmed) {
      try {
        await updateRequestStatus(id, "cancelled_by_buyer");
        toast.success("Request cancelled");
        fetchRentals();
      } catch (error) {
        toast.error("Error cancelling request");
      }
    }
  };

  const handlePayNow = async (rental) => {
    const deposit = Number(rental.deposit_paid || 0);
    const rentalFee = Number(rental.total_price) - deposit;

    const { value: confirmed } = await Swal.fire({
      title: 'Confirm Payment',
      html: `
        <div class="text-left space-y-4 p-4">
          <div class="bg-surface rounded-2xl p-4 space-y-2 border border-line">
            <div class="flex justify-between text-sm">
              <span class="text-muted">Rental fee:</span>
              <span class="font-bold text-navy">${rentalFee.toFixed(2)} EGP</span>
            </div>
            <div class="flex justify-between text-sm">
              <span class="text-muted">Refundable deposit:</span>
              <span class="font-bold text-blue-600">+ ${deposit.toFixed(2)} EGP</span>
            </div>
            <div class="pt-2 border-t border-line flex justify-between">
              <span class="font-bold text-navy">Total Amount:</span>
              <span class="font-bold text-navy">${rental.total_price} EGP</span>
            </div>
          </div>
          <div class="p-4 bg-blue-50 rounded-xl border border-blue-100">
            <p class="text-xs text-blue-700 leading-relaxed">
              <strong>Wallet Payment:</strong> The total amount will be deducted from your available wallet balance. Please ensure you have enough funds before proceeding.
            </p>
          </div>
          <p class="text-xs text-muted text-center italic">Simulated payment. The amount stays in escrow until the owner confirms the return.</p>
        </div>
      `,
      showCancelButton: true,
      confirmButtonText: 'Confirm & Pay',
      confirmButtonColor: '#050F2A',
    });

    if (confirmed) {
      try {
        Swal.fire({
          title: 'Processing Payment...',
          didOpen: () => Swal.showLoading()
        });

        await payForRental({ 
          rental_request_id: rental.id, 
          card_details: { type: 'wallet' } // Sending dummy data to satisfy backend if needed, but backend now uses userId
        });

        Swal.fire({
          icon: 'success',
          title: 'Payment Successful',
          text: 'Funds are now held in escrow safely!',
          confirmButtonColor: '#050F2A'
        });
        fetchRentals();
      } catch (error) {
        Swal.fire({
          icon: 'error',
          title: 'Payment Failed',
          text: error.message || 'Something went wrong'
        });
      }
    }
  };

  const handlePhotoUpload = (e) => {
    const files = Array.from(e.target.files);
    if (deliveryPhotos.length + files.length > 5) {
      toast.error("You can only upload up to 5 condition photos");
      return;
    }
    setDeliveryPhotos((prev) => [...prev, ...files]);
  };

  const submitDeliveryConfirmation = async () => {
    if (deliveryPhotos.length === 0) {
      toast.error("Please upload at least one condition photo");
      return;
    }

    setIsSubmittingDelivery(true);
    try {
      const formData = new FormData();
      deliveryPhotos.forEach((photo) => {
        formData.append("photos", photo);
      });

      await confirmDelivery(selectedRentalForDelivery.rental_id, formData);
      toast.success("Delivery confirmed successfully!");
      setIsDeliveryModalOpen(false);
      setDeliveryPhotos([]);
      fetchRentals();
    } catch (error) {
      toast.error(error.message || "Failed to confirm delivery");
    } finally {
      setIsSubmittingDelivery(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <div className="animate-pulse flex flex-col items-center gap-4">
          <div className="w-16 h-16 bg-tint rounded-full flex items-center justify-center">
            <Package className="text-gray-300" size={32} />
          </div>
          <div className="h-4 w-32 bg-tint rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-surface pb-20">
      {/* Premium Header */}
      <div className="bg-white border-b border-line sticky top-0 z-30">
        <div className="max-w-[1400px] mx-auto px-6 py-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div>
              <div className="flex items-center gap-2 text-xs text-muted font-bold first-letter:uppercase mb-3">
                <Link to="/" className="hover:text-black">Marketplace</Link>
                <ArrowRight size={10} />
                <span className="text-gray-900">My Rentals</span>
              </div>
              <h1 className="text-4xl font-bold text-navy tracking-tight">My Rentals</h1>
            </div>

            <div className="flex items-center gap-4 flex-1 max-w-2xl">
              <div className="relative flex-1 group">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted group-focus-within:text-navy transition-colors" size={20} />
                <input
                  type="text"
                  placeholder="Search by product name..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-surface border border-line rounded-2xl py-4 pl-12 pr-4 text-sm focus:bg-white focus:ring-4 focus:ring-navy/5 transition-all outline-none"
                />
              </div>
              <div className="relative">
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="appearance-none bg-white border border-line text-navy px-6 py-4 pr-12 rounded-2xl text-sm font-bold outline-none cursor-pointer hover:bg-surface transition-all"
                >
                  <option value="latest">Sort: Newest</option>
                  <option value="price-low">Price: Lowest</option>
                </select>
                <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-muted" size={16} />
              </div>
            </div>
          </div>

          {/* Sub-tabs */}
          <div className="flex items-center gap-8 mt-10">
            {['all', 'active', 'pending', 'history'].map(tab => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`relative pb-4 text-sm font-bold transition-all ${activeTab === tab ? 'text-navy' : 'text-muted hover:text-gray-600'}`}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)}
                {activeTab === tab && (
                  <div className="absolute bottom-0 left-0 w-full h-1 bg-navy rounded-full"></div>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-[1400px] mx-auto px-6 mt-10">
        <div className="flex flex-col lg:flex-row gap-12">
          {/* Enhanced Sidebar */}
          <div className="w-full lg:w-64 flex-shrink-0">
            <div className="bg-white rounded-3xl p-6 border border-line shadow-sm sticky top-44">
              <h3 className="text-xs font-bold text-muted first-letter:uppercase mb-6">Filter by Category</h3>
              <div className="flex flex-col gap-4">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    onClick={() => setSelectedCategory(cat.id)}
                    className={`flex items-center justify-between group transition-all ${selectedCategory.toString() === cat.id.toString() ? 'text-navy' : 'text-muted hover:text-gray-900'}`}
                  >
                    <span className="text-sm font-bold">{cat.name || cat}</span>
                    <div className={`w-2 h-2 rounded-full transition-all ${selectedCategory.toString() === cat.id.toString() ? 'bg-navy scale-150' : 'bg-tint group-hover:bg-gray-300'}`}></div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Grid Area */}
          <div className="flex-1">
            {filteredRentals.length === 0 ? (
              <div className="bg-white rounded-2xl p-24 flex flex-col items-center text-center border border-line shadow-sm">
                <div className="w-24 h-24 bg-surface rounded-full flex items-center justify-center text-gray-200 mb-8">
                  <Package size={48} strokeWidth={1.5} />
                </div>
                <h2 className="text-2xl font-bold text-navy mb-4 text-balance">Your rental list is empty</h2>
                <p className="text-muted max-w-sm mb-10 leading-relaxed text-sm">
                  You haven't made any requests in this category yet. Start exploring the marketplace!
                </p>
                <Link to="/" className="bg-navy text-white px-10 py-4 rounded-2xl font-bold hover:scale-105 transition-transform shadow-xl">
                  Explore Products
                </Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-8">
                {filteredRentals.map((rental) => {
                  const status = getRentalStatus(rental);
                  const timeInfo = calculateTimeDisplay(rental);
                  
                  return (
                    <div key={rental.id} className="bg-white rounded-2xl border border-line shadow-lg hover:shadow-lg transition-all duration-700 group flex flex-col overflow-hidden h-full">
                      {/* Image Section with Overlay Status */}
                      <div className="relative h-64 w-full overflow-hidden bg-surface">
                        <img
                          src={getImageUrl(rental.primary_image)}
                          alt={rental.product_name}
                          className="w-full h-full object-contain p-6 group-hover:scale-105 transition-transform duration-700"
                        />
                        
                        {/* Floating Status Badge */}
                        <div className="absolute top-4 left-4 z-10">
                          <div className={`backdrop-blur-md px-4 py-2 rounded-full text-xs font-bold first-letter:uppercase flex items-center gap-2 shadow-sm border ${
                            status.color === 'amber' ? 'bg-amber-500/10 border-amber-500/20 text-amber-600' :
                            status.color === 'blue' ? 'bg-blue-500/10 border-blue-500/20 text-blue-600' :
                            status.color === 'green' ? 'bg-green-500/10 border-green-500/20 text-green-600' :
                            status.color === 'red' ? 'bg-red-500/10 border-red-500/20 text-red-600' :
                            'bg-gray-500/10 border-gray-500/20 text-muted'
                          }`}>
                            <div className={`w-1.5 h-1.5 rounded-full animate-pulse ${
                              status.color === 'amber' ? 'bg-amber-500' :
                              status.color === 'blue' ? 'bg-blue-500' :
                              status.color === 'green' ? 'bg-green-500' :
                              status.color === 'red' ? 'bg-red-500' : 'bg-gray-500'
                            }`}></div>
                            {status.label}
                          </div>
                        </div>

                        {rental.request_status === "pending" && (
                          <button
                            onClick={() => handleCancelRequest(rental.id)}
                            className="absolute top-4 right-4 p-2.5 bg-white/80 backdrop-blur text-red-500 rounded-full shadow-lg hover:bg-red-500 hover:text-white transition-all transform hover:rotate-90"
                          >
                            <Trash2 size={16} />
                          </button>
                        )}

                        {/* Glassy Timer Overlay at bottom of image */}
                        {timeInfo && (
                          <div className="absolute bottom-0 left-0 right-0 backdrop-blur-xl bg-white/40 border-t border-white/50 p-4 flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-8 h-8 rounded-full bg-navy flex items-center justify-center text-white">
                                <Clock size={14} />
                              </div>
                              <div>
                                <p className="text-xs font-bold text-navy first-letter:uppercase leading-none mb-1">{timeInfo.text}</p>
                                <p className="text-xs font-bold text-muted first-letter:uppercase tracking-tighter">{timeInfo.subtext}</p>
                              </div>
                            </div>
                            <div className="text-right">
                              <span className="text-xs font-bold text-navy">{timeInfo.progress}%</span>
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Content Section */}
                      <div className="p-6 flex flex-col flex-1">
                        <div className="mb-4">
                          <h3 className="text-lg font-bold text-navy mb-1 line-clamp-1 group-hover:text-blue-600 transition-colors">
                            {rental.product_name}
                          </h3>
                          <div className="flex items-center gap-2">
                            <div className="w-5 h-5 rounded-full bg-tint flex items-center justify-center text-xs font-bold text-muted">S</div>
                            <span className="text-xs text-muted font-bold">{rental.seller_name || "Premium Seller"}</span>
                          </div>
                        </div>

                        {/* Slim Progress Bar */}
                        {timeInfo && (
                          <div className="mb-6">
                            <div className="h-1 w-full bg-tint rounded-full overflow-hidden">
                              <div 
                                className={`h-full transition-all duration-1000 ease-out ${
                                  status.color === 'green' ? 'bg-gradient-to-r from-green-400 to-green-600' : 
                                  'bg-gradient-to-r from-blue-400 to-blue-600'
                                }`}
                                style={{ width: `${timeInfo.progress}%` }}
                              ></div>
                            </div>
                          </div>
                        )}

                        {/* Date Timeline Style */}
                        <div className="flex items-center gap-4 bg-surface rounded-2xl p-4 mb-6 relative">
                          <div className="flex flex-col items-center gap-1 relative z-10">
                            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
                            <div className="w-0.5 h-6 border-l-2 border-dashed border-line"></div>
                            <div className="w-2 h-2 rounded-full bg-purple-500"></div>
                          </div>
                          <div className="flex-1 flex flex-col gap-3">
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-navy">
                                {new Date(rental.start_datetime).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                <span className="text-muted font-medium ml-2">@ {new Date(rental.start_datetime).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
                              </span>
                              <span className="text-xs font-bold text-muted first-letter:uppercase">Start</span>
                            </div>
                            <div className="flex justify-between items-center">
                              <span className="text-xs font-bold text-navy">
                                {new Date(rental.end_datetime).toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })}
                                <span className="text-muted font-medium ml-2">@ {new Date(rental.end_datetime).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}</span>
                              </span>
                              <span className="text-xs font-bold text-muted first-letter:uppercase">End</span>
                            </div>
                          </div>
                        </div>

                        {/* Price & Primary Action */}
                        <div className="mt-auto pt-4 border-t border-line flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <div>
                              <p className="text-xs font-bold text-muted first-letter:uppercase leading-none mb-1">Total Amount</p>
                              <p className="text-xl font-bold text-navy">{rental.total_price} <span className="text-xs">EGP</span></p>
                            </div>
                            
                            <div className="flex items-center gap-2">
                              {rental.request_status === "accepted" && rental.payment_status === "pending" && (
                                <button 
                                  onClick={() => handlePayNow(rental)}
                                  className="bg-green-600 text-white px-4 py-2 rounded-xl font-bold text-xs hover:bg-green-700 transition-all shadow-lg shadow-green-200"
                                >
                                  Pay Now
                                </button>
                              )}
                              
                              {rental.payment_status === "held_in_escrow" && rental.delivery_status !== "confirmed" && (
                                <button 
                                  onClick={() => {
                                    setSelectedRentalForDelivery(rental);
                                    setDeliveryPhotos([]);
                                    setIsDeliveryModalOpen(true);
                                  }}
                                  className="bg-navy text-white px-4 py-2 rounded-xl font-bold text-xs hover:bg-gray-800 transition-all shadow-lg shadow-gray-200"
                                >
                                  Confirm Delivery
                                </button>
                              )}
                              
                              {rental.payment_status === "held_in_escrow" && (
                                <span className="bg-orange-100 text-orange-600 px-3 py-1 rounded-full text-xs font-bold first-letter:uppercase tracking-tighter">
                                  In Escrow
                                </span>
                              )}
                              
                              {rental.payment_status === "released_to_lessor" && (
                                <span className="bg-green-100 text-green-600 px-3 py-1 rounded-full text-xs font-bold first-letter:uppercase tracking-tighter">
                                  Released
                                </span>
                              )}
                            </div>
                          </div>

                          <div className="flex items-center justify-between">
                            <Link 
                              to={`/product/${rental.product_id}`}
                              className="text-muted text-xs font-bold hover:text-black transition-colors underline decoration-dotted"
                            >
                              View Product Details
                            </Link>
                            <Link 
                              to={`/product/${rental.product_id}`}
                              className="bg-navy text-white px-5 py-3 rounded-xl font-bold text-xs hover:bg-blue-600 transition-all flex items-center gap-2 group/btn"
                            >
                              Details
                              <ArrowRight size={14} className="group-hover/btn:translate-x-1 transition-transform" />
                            </Link>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Delivery Confirmation Modal */}
      {isDeliveryModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-navy/40 backdrop-blur-sm">
          <div className="bg-white rounded-2xl w-full max-w-lg overflow-hidden shadow-2xl">
            <div className="p-6 border-b border-line flex justify-between items-center bg-surface">
              <h2 className="text-xl font-bold text-navy">Confirm Delivery</h2>
              <button 
                onClick={() => setIsDeliveryModalOpen(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full bg-white text-muted hover:text-navy hover:shadow-md transition-all"
              >
                <XCircle size={20} />
              </button>
            </div>
            
            <div className="p-8">
              <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-6 flex gap-3">
                <AlertCircle className="text-blue-500 shrink-0 mt-0.5" size={18} />
                <p className="text-sm text-blue-800 leading-relaxed font-medium">
                  Please upload photos of the item's current condition before you start the rental. This protects you in case of any existing damage.
                </p>
              </div>

              <div className="space-y-4">
                <label className="block text-sm font-bold text-gray-700">Condition Photos (Max 5)</label>
                
                {deliveryPhotos.length > 0 && (
                  <div className="flex flex-wrap gap-3 mb-4">
                    {deliveryPhotos.map((photo, index) => (
                      <div key={index} className="relative w-20 h-20 rounded-xl overflow-hidden border border-line">
                        <img 
                          src={URL.createObjectURL(photo)} 
                          alt="Condition preview" 
                          className="w-full h-full object-cover"
                        />
                        <button 
                          onClick={() => setDeliveryPhotos(prev => prev.filter((_, i) => i !== index))}
                          className="absolute top-1 right-1 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg"
                        >
                          <Trash2 size={10} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {deliveryPhotos.length < 5 && (
                  <div className="relative">
                    <input 
                      type="file" 
                      multiple 
                      accept="image/*"
                      onChange={handlePhotoUpload}
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
                    />
                    <div className="w-full border-2 border-dashed border-line rounded-2xl p-8 flex flex-col items-center justify-center text-muted group hover:border-navy hover:bg-surface transition-all">
                      <div className="w-12 h-12 bg-tint rounded-full flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-navy group-hover:text-white transition-all">
                        <Package size={20} />
                      </div>
                      <span className="text-sm font-bold group-hover:text-navy">Click or drag photos here</span>
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="p-6 bg-surface border-t border-line flex justify-end gap-3">
              <button 
                onClick={() => setIsDeliveryModalOpen(false)}
                className="px-6 py-3 rounded-xl font-bold text-muted hover:bg-gray-200 transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={submitDeliveryConfirmation}
                disabled={isSubmittingDelivery || deliveryPhotos.length === 0}
                className="bg-navy text-white px-8 py-3 rounded-xl font-bold hover:scale-105 transition-all shadow-lg disabled:opacity-50 disabled:hover:scale-100 flex items-center gap-2"
              >
                {isSubmittingDelivery ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                    Confirming...
                  </>
                ) : "Confirm Delivery"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MyRentals;
