import React, { useState, useEffect } from "react";
import {
  Star,
  Send,
  Trash2,
  User as UserIcon,
  MessageSquareText,
  MoreVertical,
} from "lucide-react";
import {
  getProductReviews,
  addProductReview,
  deleteProductReview,
} from "../../server/ProductsApi";
import { toast } from "react-toastify";
import Swal from "sweetalert2";
import { getImageUrl } from "../../config";

const ProductReviews = ({ productId, sellerId }) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [newReview, setNewReview] = useState({ rating: 5, comment: "" });
  const [submitting, setSubmitting] = useState(false);
  const [isInputFocused, setIsInputFocused] = useState(false);
  const currentUser = JSON.parse(localStorage.getItem("user") || "{}");
  const isAdmin = Boolean(currentUser.isAdmin);

  const fetchReviews = async () => {
    try {
      const data = await getProductReviews(productId);
      setReviews(data);
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (productId) fetchReviews();
  }, [productId]);

  const handleSubmit = async () => {
    if (!localStorage.getItem("token")) {
      toast.info("Please login to leave a review.");
      return;
    }

    if (!newReview.comment.trim()) return;

    try {
      setSubmitting(true);
      await addProductReview({
        product_id: productId,
        rating: newReview.rating,
        comment: newReview.comment,
      });
      setNewReview({ rating: 5, comment: "" });
      setIsInputFocused(false);
      toast.success("Review posted!");
      fetchReviews();
    } catch (error) {
      toast.error(error.message || "Failed to add review");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id) => {
    const result = await Swal.fire({
      title: "Delete this review?",
      text: "This action cannot be undone.",
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#050F2A",
      cancelButtonColor: "#ef4444",
      confirmButtonText: "Delete",
    });

    if (result.isConfirmed) {
      try {
        await deleteProductReview(id);
        fetchReviews();
      } catch (error) {
        toast.error("Failed to delete review");
      }
    }
  };

  const renderStars = (rating, setRating = null) =>
    setRating ? (
      <div className="flex" role="group" aria-label="Rating">
        {[1, 2, 3, 4, 5].map((star) => (
          <button
            key={star}
            type="button"
            aria-label={`${star} ${star === 1 ? "star" : "stars"}`}
            aria-pressed={star === rating}
            onClick={() => setRating(star)}
            className="flex h-11 w-9 items-center justify-center"
          >
            <Star size={22} className={star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-400"} />
          </button>
        ))}
      </div>
    ) : (
      <span className="flex gap-0.5" role="img" aria-label={`${rating} out of 5`}>
        {[1, 2, 3, 4, 5].map((star) => (
          <Star key={star} size={14} className={star <= rating ? "fill-amber-400 text-amber-400" : "text-slate-300"} />
        ))}
      </span>
    );

  return (
    <section>
      <h2 className="mb-6 text-xl font-bold">
        {reviews.length} {reviews.length === 1 ? "review" : "reviews"}
      </h2>

      {/* New review */}
      <div className="flex gap-4 mb-12">
        <div className="w-10 h-10 rounded-full bg-tint overflow-hidden flex-shrink-0">
          {currentUser.profile_image ? (
            <img
              src={
                getImageUrl(currentUser.profile_image)
              }
              alt=""
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-muted bg-surface">
              <UserIcon size={20} />
            </div>
          )}
        </div>
        <div className="flex-1">
          <input
            type="text"
            placeholder="Write a review..."
            aria-label="Write a review"
            value={newReview.comment}
            onFocus={() => setIsInputFocused(true)}
            onChange={(e) =>
              setNewReview({ ...newReview, comment: e.target.value })
            }
            className="w-full border-b border-line py-1 text-sm focus:outline-none focus:border-navy transition-colors bg-transparent placeholder-gray-500"
          />
          {isInputFocused && (
            <div className="flex flex-col mt-4 animate-in fade-in slide-in-from-top-2 duration-300">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <span className="text-xs font-bold text-muted first-letter:uppercase">
                    Rate:
                  </span>
                  {renderStars(newReview.rating, (val) =>
                    setNewReview({ ...newReview, rating: val }),
                  )}
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setIsInputFocused(false);
                      setNewReview({ rating: 5, comment: "" });
                    }}
                    className="px-4 py-2 text-sm font-bold text-navy hover:bg-tint rounded-full transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSubmit}
                    disabled={!newReview.comment.trim() || submitting}
                    className={`px-4 py-2 text-sm font-bold rounded-full transition-all ${
                      newReview.comment.trim()
                        ? "bg-navy text-white shadow-md hover:bg-navy/90"
                        : "bg-tint text-muted cursor-not-allowed"
                    }`}
                  >
                    {submitting ? "Posting..." : "Post review"}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Reviews List */}
      <div className="space-y-8">
        {loading ? (
          <div className="py-10 text-center">
            <div className="w-6 h-6 border-2 border-navy/10 border-t-navy rounded-full animate-spin mx-auto"></div>
          </div>
        ) : reviews.length > 0 ? (
          reviews.map((review) => (
            <div key={review.id} className="group flex gap-4">
              <div className="w-10 h-10 rounded-full bg-tint overflow-hidden flex-shrink-0 border border-line">
                {review.user_image ? (
                  <img
                    src={
                      getImageUrl(review.user_image)
                    }
                    alt=""
              className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-muted">
                    <UserIcon size={18} />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-bold text-navy">
                    {review.Firstname} {review.LastName}
                  </span>
                  <span className="text-xs text-muted font-medium">
                    {new Date(review.created_at).toLocaleDateString()}
                  </span>
                  {renderStars(review.rating)}
                </div>
                <p className="text-sm text-gray-800 leading-normal mb-2 pr-8">
                  {review.comment}
                </p>
                <div className="flex items-center gap-4 text-xs font-bold text-muted">
                  {(currentUser.id === sellerId || isAdmin) && (
                    <button
                      onClick={() => handleDelete(review.id)}
                      aria-label="Delete this review"
                      className="ml-auto flex h-11 w-11 items-center justify-center text-muted hover:text-red-600"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>
            </div>
          ))
        ) : (
          <div className="py-20 text-center border-y border-line">
            <MessageSquareText
              size={32}
              className="mx-auto text-gray-200 mb-2"
            />
            <p className="text-muted text-sm font-medium">
              No reviews yet.
            </p>
          </div>
        )}
      </div>
    </section>
  );
};

export default ProductReviews;
