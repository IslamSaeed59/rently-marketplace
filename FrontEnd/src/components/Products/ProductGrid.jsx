import useFavorites from "../../hooks/useFavorites";
import ProductCard from "./ProductCard";

const COLUMNS = {
  3: "sm:grid-cols-2 xl:grid-cols-3",
  4: "sm:grid-cols-2 lg:grid-cols-4",
};

const ProductGrid = ({ products, loading = false, columns = 4, placeholders = 8 }) => {
  const { favorites, toggle } = useFavorites();

  return (
    <div className={`grid grid-cols-1 gap-5 ${COLUMNS[columns]}`} aria-busy={loading}>
      {loading
        ? Array.from({ length: placeholders }, (_, index) => (
            <div key={index} className="animate-pulse overflow-hidden rounded-2xl border border-line bg-white">
              <div className="aspect-[4/3] bg-tint" />
              <div className="space-y-3 p-4">
                <div className="h-4 w-3/4 rounded bg-tint" />
                <div className="h-3 w-1/2 rounded bg-tint" />
                <div className="h-4 w-1/3 rounded bg-tint" />
              </div>
            </div>
          ))
        : products.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isFavorite={favorites.has(product.id)}
              onToggleFavorite={toggle}
            />
          ))}
    </div>
  );
};

export default ProductGrid;
