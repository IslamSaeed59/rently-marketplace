import { Heart, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { getImageUrl } from "../../config";
import { formatMoney, getPrice } from "../../utils/product";
import Rating from "./Rating";

// The only product card on the site.
const ProductCard = ({ product, isFavorite, onToggleFavorite }) => {
  const { amount, unit } = getPrice(product);

  return (
    <article className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-white transition-shadow duration-200 hover:shadow-lg">
      <div className="relative aspect-[4/3] overflow-hidden bg-white">
        <img
          src={getImageUrl(product.primary_image)}
          alt=""
          loading="lazy"
          className="h-full w-full object-contain p-3 transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {!product.is_available && (
          <span className="absolute left-3 top-3 rounded-lg bg-navy px-2.5 py-1 text-xs font-medium text-white">
            Unavailable
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-1.5 border-t border-line p-4">
        <h3 className="line-clamp-2 min-h-[2.5em] text-base font-semibold">
          {/* The link covers the whole card. The heart sits above it. */}
          <Link to={`/product/${product.id}`} className="after:absolute after:inset-0 after:rounded-2xl">
            {product.name}
          </Link>
        </h3>
        <p className="flex min-w-0 items-center gap-1.5 text-sm text-muted">
          <MapPin size={14} className="shrink-0" aria-hidden="true" />
          <bdi className="truncate">{product.location || "Egypt"}</bdi>
        </p>
        <div className="mt-auto flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1 pt-2">
          <p className="font-semibold">
            {formatMoney(amount)}
            <span className="text-sm font-normal text-muted"> / {unit}</span>
          </p>
          <Rating average={product.rating_avg} count={product.rating_count} />
        </div>
      </div>

      <button
        type="button"
        aria-pressed={isFavorite}
        aria-label={isFavorite ? `Remove ${product.name} from favorites` : `Save ${product.name} to favorites`}
        onClick={() => onToggleFavorite(product.id)}
        className="absolute right-2 top-2 z-10 flex h-11 w-11 items-center justify-center rounded-full border border-line bg-white transition-colors hover:border-violet"
      >
        <Heart size={18} className={isFavorite ? "fill-red-600 text-red-600" : ""} aria-hidden="true" />
      </button>
    </article>
  );
};

export default ProductCard;
