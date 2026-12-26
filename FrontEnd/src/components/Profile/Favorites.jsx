import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getMyFavorites, toggleFavorite } from "../../server/ProductsApi";
import EmptyState from "../Products/EmptyState";
import ProductCard from "../Products/ProductCard";

// A saved item as the product card expects it.
const toProduct = (item) => ({ ...item, id: item.product_id, primary_image: item.main_image });

const Favorites = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getMyFavorites()
      .then((items) => setProducts(items.map(toProduct)))
      .catch((error) => {
        console.error("Error fetching favorites:", error);
        toast.error("Failed to load favorites");
      })
      .finally(() => setLoading(false));
  }, []);

  const handleRemove = async (productId) => {
    try {
      await toggleFavorite(productId);
      setProducts((current) => current.filter((item) => item.id !== productId));
      toast.success("Removed from favorites");
    } catch {
      toast.error("Failed to remove from favorites");
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <div className="page py-10">
        <h1 className="text-3xl font-bold">My favorites</h1>
        <p className="mb-8 mt-2 text-muted">
          {loading ? "Loading..." : `${products.length} saved ${products.length === 1 ? "item" : "items"}`}
        </p>
        {!loading && products.length === 0 ? (
          <EmptyState icon={Heart} title="No favorites yet" text="Tap the heart on any product to keep it here.">
            <Link
              to="/search"
              className="inline-flex min-h-11 items-center rounded-lg bg-navy px-6 font-semibold text-white hover:bg-navy-soft"
            >
              Find something to rent
            </Link>
          </EmptyState>
        ) : (
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {products.map((product) => (
              <ProductCard key={product.id} product={product} isFavorite onToggleFavorite={handleRemove} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
