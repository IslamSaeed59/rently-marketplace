import { useEffect, useMemo, useState } from "react";
import { SearchX } from "lucide-react";
import { Link, useSearchParams } from "react-router-dom";
import { toast } from "react-toastify";
import { getAllCategories } from "../../server/Api";
import { getAllProducts } from "../../server/ProductsApi";
import { getPrice } from "../../utils/product";
import EmptyState from "../Products/EmptyState";
import ProductGrid from "../Products/ProductGrid";
import SearchBar from "./SearchBar";

const SORTS = {
  newest: { label: "Newest first" },
  rating: { label: "Best rated", compare: (a, b) => (b.rating_avg || 0) - (a.rating_avg || 0) },
  price_low: { label: "Price: low to high", compare: (a, b) => getPrice(a).amount - getPrice(b).amount },
  price_high: { label: "Price: high to low", compare: (a, b) => getPrice(b).amount - getPrice(a).amount },
};

const PAGE_SIZE = 24;

const SearchPage = () => {
  const [params, setParams] = useSearchParams();
  const keyword = params.get("q") || "";
  const governorate = params.get("gov") || "";
  const category = params.get("cat") || "";

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("newest");
  const filterKey = [keyword, governorate, category, sort].join("|");
  const [shown, setShown] = useState({ filterKey, count: PAGE_SIZE });
  // A new search starts from the first page again.
  const visible = shown.filterKey === filterKey ? shown.count : PAGE_SIZE;

  useEffect(() => {
    Promise.all([getAllProducts(), getAllCategories()])
      .then(([items, groups]) => {
        setProducts(items.filter((item) => item.is_active));
        setCategories(groups);
      })
      .catch((error) => {
        console.error("Error fetching search data:", error);
        toast.error("Failed to load results");
      })
      .finally(() => setLoading(false));
  }, []);

  const results = useMemo(() => {
    const words = keyword.toLowerCase();
    // A category also covers its subcategories.
    const allowed = new Set(
      categories
        .filter((item) => String(item.id) === category || String(item.parent_id) === category)
        .map((item) => item.id),
    );
    const found = products.filter(
      (item) =>
        (!words ||
          item.name.toLowerCase().includes(words) ||
          item.description?.toLowerCase().includes(words)) &&
        (!governorate || item.location?.includes(governorate)) &&
        (!category || allowed.has(item.category_id)),
    );
    const { compare } = SORTS[sort];
    return compare ? found.sort(compare) : found;
  }, [products, categories, keyword, governorate, category, sort]);

  const chooseCategory = (id) => {
    const next = new URLSearchParams(params);
    if (id) next.set("cat", id);
    else next.delete("cat");
    setParams(next);
  };

  const options = [{ id: "", name: "All" }, ...categories.filter((item) => !item.parent_id)];

  return (
    <div className="min-h-screen bg-surface pb-16">
      <div className="on-navy bg-navy text-white">
        <div className="page py-10">
          <h1 className="mb-5 text-3xl font-bold">Find something to rent</h1>
          <SearchBar key={params.toString()} keyword={keyword} governorate={governorate} category={category} />
        </div>
      </div>

      <div className="page pt-8">
        <div className="mb-6 flex flex-wrap gap-2" role="group" aria-label="Category">
          {options.map((item) => {
            const isActive = String(item.id) === category;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => chooseCategory(item.id)}
                className={`min-h-11 border px-4 text-sm font-medium transition-colors ${
                  isActive ? "border-navy bg-navy text-white" : "border-line bg-white hover:border-violet"
                }`}
              >
                {item.name}
              </button>
            );
          })}
        </div>

        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <p className="text-muted" aria-live="polite">
            {loading ? "Loading..." : `${results.length} ${results.length === 1 ? "item" : "items"}`}
            {keyword && !loading && <> for “{keyword}”</>}
          </p>
          <label className="flex items-center gap-2 text-sm text-muted">
            Sort by
            <select
              value={sort}
              onChange={(event) => setSort(event.target.value)}
              className="h-11 border border-line bg-white px-3 font-medium text-navy"
            >
              {Object.entries(SORTS).map(([id, { label }]) => (
                <option key={id} value={id}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </div>

        {!loading && results.length === 0 ? (
          <EmptyState icon={SearchX} title="Nothing matches this search" text="Try another word, or look in all of Egypt.">
            <Link
              to="/search"
              className="inline-flex min-h-11 items-center rounded-lg bg-navy px-6 font-semibold text-white hover:bg-navy-soft"
            >
              Clear the search
            </Link>
          </EmptyState>
        ) : (
          <>
            <ProductGrid products={results.slice(0, visible)} loading={loading} />
            {results.length > visible && (
              <div className="mt-8 text-center">
                <button
                  type="button"
                  onClick={() => setShown({ filterKey, count: visible + PAGE_SIZE })}
                  className="min-h-11 rounded-lg border border-line bg-white px-6 font-semibold hover:border-violet"
                >
                  Show more ({results.length - visible})
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default SearchPage;
