import { useEffect, useState } from "react";
import { BadgeCheck, Heart, MapPin, MessageSquare, PackageX } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { getImageUrl, PLACEHOLDER_IMAGE } from "../../config";
import { initiateChat } from "../../server/ChatApi";
import {
  checkFavoriteStatus,
  getProductAvailability,
  getProductById,
  toggleFavorite,
} from "../../server/ProductsApi";
import Avatar from "../Products/Avatar";
import BookingBox, { MobileBookingBar } from "../Products/BookingBox";
import EmptyState from "../Products/EmptyState";
import Rating from "../Products/Rating";
import ProductReviews from "./ProductReviews";

const Gallery = ({ images, name }) => {
  const [current, setCurrent] = useState(0);
  return (
    <div>
      <div className="flex aspect-[4/3] items-center justify-center overflow-hidden rounded-2xl border border-line bg-white">
        <img src={images[current]} alt={name} className="h-full w-full object-contain p-4 sm:p-6" />
      </div>
      {images.length > 1 && (
        <div className="mt-3 flex gap-3">
          {images.map((image, index) => (
            <button
              key={image}
              type="button"
              aria-label={`Photo ${index + 1} of ${images.length}`}
              aria-pressed={index === current}
              onClick={() => setCurrent(index)}
              className={`h-18 w-18 overflow-hidden border-2 bg-white p-1 ${index === current ? "border-navy" : "border-line hover:border-violet"}`}
            >
              <img src={image} alt="" className="h-full w-full object-contain" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [product, setProduct] = useState(null);
  const [blackouts, setBlackouts] = useState([]);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isCurrent = true;
    const load = async () => {
      setLoading(true);
      try {
        const [details, availability] = await Promise.all([getProductById(id), getProductAvailability(id)]);
        if (!isCurrent) return;
        setProduct(details);
        setBlackouts(availability.blackouts || []);
        if (localStorage.getItem("token")) {
          const status = await checkFavoriteStatus(id);
          if (isCurrent) setIsFavorite(status.isFavorite);
        }
      } catch (error) {
        console.error("Error fetching product details:", error);
      } finally {
        if (isCurrent) setLoading(false);
      }
    };
    load();
    return () => {
      isCurrent = false;
    };
  }, [id]);

  const requireLogin = (message) => {
    if (localStorage.getItem("token")) return true;
    toast.info(message);
    navigate("/login");
    return false;
  };

  const handleToggleFavorite = async () => {
    if (!requireLogin("Please login to manage favorites.")) return;
    try {
      const result = await toggleFavorite(product.id);
      setIsFavorite(result.isFavorite);
      toast.success(result.message);
    } catch {
      toast.error("Failed to update favorites");
    }
  };

  const handleChat = async () => {
    if (!requireLogin("Please login to chat with the owner.")) return;
    try {
      const { conversationId } = await initiateChat({
        receiver_id: product.seller_id,
        product_id: product.id,
      });
      navigate("/chat", {
        state: { conversationId, receiverId: product.seller_id, productId: product.id },
      });
    } catch (error) {
      console.error("Chat initiation error:", error);
      toast.error("Failed to start chat with the owner");
    }
  };

  if (loading) {
    return (
      <div className="page min-h-screen animate-pulse py-10" aria-busy="true" aria-label="Loading">
        <div className="mb-6 h-9 w-2/3 rounded bg-tint" />
        <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <div className="aspect-[4/3] rounded-2xl bg-tint" />
          <div className="h-96 rounded-2xl bg-tint" />
        </div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page min-h-[60vh] py-16">
        <EmptyState icon={PackageX} title="This product is not available" text="It may have been removed by its owner.">
          <Link
            to="/search"
            className="inline-flex min-h-11 items-center rounded-lg bg-navy px-6 font-semibold text-white hover:bg-navy-soft"
          >
            See all products
          </Link>
        </EmptyState>
      </div>
    );
  }

  const images = product.images?.length
    ? product.images.map((image) => getImageUrl(image.image_url))
    : [PLACEHOLDER_IMAGE];
  const paragraphs = (product.description || "").split("\n").filter((text) => text.trim());
  const place = product.location || "Egypt";
  const sellerName = product.seller_name || "Rently member";

  return (
    <div className="min-h-screen bg-surface pb-24 lg:pb-16">
      <div className="page pt-8">
        <nav aria-label="Breadcrumb" className="mb-3 text-sm text-muted">
          <Link to="/" className="hover:text-navy hover:underline">
            Home
          </Link>
          <span aria-hidden="true"> / </span>
          <Link to={`/search?cat=${product.category_id}`} className="hover:text-navy hover:underline">
            {product.category_name || "Products"}
          </Link>
        </nav>

        <div className="mb-6 flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <h1 className="text-3xl font-bold">{product.name}</h1>
            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted">
              <Rating average={product.rating_avg} count={product.rating_count} showLabel />
              <span className="flex items-center gap-1.5">
                <MapPin size={16} aria-hidden="true" />
                <bdi>{place}</bdi>
              </span>
            </div>
          </div>
          <button
            type="button"
            aria-pressed={isFavorite}
            onClick={handleToggleFavorite}
            className="flex h-11 items-center gap-2 border border-line bg-white px-4 text-sm font-medium hover:border-violet"
          >
            <Heart size={18} className={isFavorite ? "fill-red-600 text-red-600" : ""} aria-hidden="true" />
            {isFavorite ? "Saved" : "Save"}
          </button>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_24rem]">
          <Gallery key={product.id} images={images} name={product.name} />

          <div className="lg:sticky lg:top-24 lg:col-start-2 lg:row-span-2">
            <BookingBox key={product.id} product={product} blackouts={blackouts} />
          </div>

          <div className="space-y-10 lg:col-start-1">
            <section>
              <h2 className="mb-3 text-xl font-bold">About this item</h2>
              {paragraphs.length > 0 ? (
                paragraphs.map((text, index) => (
                  <p key={index} dir="auto" className="mb-2 max-w-prose break-words text-muted">
                    {text}
                  </p>
                ))
              ) : (
                <p className="text-muted">The owner has not written a description yet.</p>
              )}
            </section>

            <section className="flex flex-wrap items-center gap-4 rounded-2xl border border-line bg-white p-4">
              <Avatar name={sellerName} image={product.seller_image} />
              <div className="min-w-0 flex-1">
                <h2 className="font-semibold">
                  <bdi>{sellerName}</bdi>
                </h2>
                <p className="flex items-center gap-1 text-sm text-muted">
                  {product.seller_verified ? (
                    <>
                      <BadgeCheck size={16} className="text-green-700" aria-hidden="true" />
                      Identity verified
                    </>
                  ) : (
                    "Owner"
                  )}
                </p>
              </div>
              <button
                type="button"
                onClick={handleChat}
                className="flex h-11 items-center gap-2 border border-navy px-4 text-sm font-semibold hover:bg-tint"
              >
                <MessageSquare size={16} aria-hidden="true" />
                Message
              </button>
            </section>

            <section>
              <h2 className="mb-3 text-xl font-bold">Pick-up area</h2>
              <div className="h-64 overflow-hidden rounded-2xl border border-line bg-tint">
                <iframe
                  title={`Map of ${place}`}
                  loading="lazy"
                  className="h-full w-full"
                  src={`https://maps.google.com/maps?q=${encodeURIComponent(place)}&t=&z=13&ie=UTF8&iwloc=&output=embed`}
                />
              </div>
            </section>

            <ProductReviews productId={product.id} sellerId={product.seller_id} />
          </div>
        </div>
      </div>
      <MobileBookingBar product={product} />
    </div>
  );
};

export default ProductDetails;
