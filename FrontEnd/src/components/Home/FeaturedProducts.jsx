import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { getAllProducts } from "../../server/ProductsApi";
import ProductGrid from "../Products/ProductGrid";

const LIMIT = 12;

// Featured products first, then the best reviewed ones.
const byInterest = (a, b) =>
  Number(b.is_featured) - Number(a.is_featured) ||
  b.rating_count - a.rating_count ||
  b.id - a.id;

const FeaturedProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getAllProducts()
      .then((items) => setProducts(items.filter((item) => item.is_active).sort(byInterest).slice(0, LIMIT)))
      .catch((error) => console.error("Error fetching products:", error))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="page py-14">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-2xl font-bold">Ready to rent</h2>
        <Link
          to="/search"
          className="inline-flex min-h-11 items-center gap-2 font-semibold text-violet-deep hover:underline"
        >
          See all products
          <ArrowRight size={18} aria-hidden="true" />
        </Link>
      </div>
      <ProductGrid products={products} loading={loading} />
    </section>
  );
};

export default FeaturedProducts;
