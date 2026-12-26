import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { PackagePlus, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import { getImageUrl } from "../../../config";
import { deleteProduct, getMyListings } from "../../../server/ProductsApi";
import { formatMoney, getPrice } from "../../../utils/product";
import PageHeader, { PROFILE_PARENT } from "../../PageHeader";
import EmptyState from "../../Products/EmptyState";

const AddLink = () => (
  <Link
    to="/products/create"
    className="inline-flex h-11 items-center gap-2 rounded-lg bg-navy px-5 text-sm font-semibold text-white hover:bg-navy-soft"
  >
    <Plus size={18} aria-hidden="true" />
    List an item
  </Link>
);

const MyListings = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const load = useCallback(async () => {
    try {
      setProducts(await getMyListings());
    } catch (error) {
      console.error("Error fetching listings:", error);
      toast.error("Failed to load your listings.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const handleDelete = async (product) => {
    if (!window.confirm(`Delete "${product.name}"? This cannot be undone.`)) return;
    try {
      await deleteProduct(product.id);
      toast.success("Listing deleted");
      load();
    } catch {
      toast.error("Failed to delete the listing");
    }
  };

  const shown = products.filter(({ name }) => name.toLowerCase().includes(searchTerm.toLowerCase()));

  return (
    <div className="min-h-screen bg-surface">
      <div className="page py-8">
        <PageHeader title="My listings" text="The items you rent out." parent={PROFILE_PARENT}>
          <AddLink />
        </PageHeader>

        {products.length > 0 && (
          <div className="relative mb-6 max-w-sm">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search your listings"
              placeholder="Search your listings"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="h-11 w-full border border-line bg-white pl-11 pr-4"
            />
          </div>
        )}

        {loading ? (
          <p className="py-16 text-center text-muted">Loading your listings...</p>
        ) : shown.length === 0 ? (
          <EmptyState
            icon={PackagePlus}
            title={products.length > 0 ? "No listing matches your search" : "You have no listings yet"}
            text={products.length > 0 ? "" : "Add a photo, a price and your area, and people can send you requests."}
          >
            {products.length === 0 && <AddLink />}
          </EmptyState>
        ) : (
          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {shown.map((product) => {
              const { amount, unit } = getPrice(product);
              return (
                <li key={product.id} className="flex flex-col overflow-hidden rounded-2xl border border-line bg-white">
                  <Link to={`/product/${product.id}`} className="block">
                    <img
                      src={getImageUrl(product.primary_image)}
                      alt=""
                      loading="lazy"
                      className="aspect-[4/3] w-full border-b border-line object-contain p-4"
                    />
                    <div className="p-4 pb-0">
                      <h2 className="font-semibold hover:underline">{product.name}</h2>
                      <p className="mt-1 text-sm text-muted">
                        <bdi>{product.location}</bdi>
                      </p>
                      <p className="mt-2 font-bold">
                        {formatMoney(amount)}
                        <span className="text-sm font-normal text-muted"> / {unit}</span>
                      </p>
                    </div>
                  </Link>
                  <div className="mt-auto flex gap-2 p-4">
                    <Link
                      to={`/products/edit/${product.id}`}
                      className="flex h-11 flex-1 items-center justify-center gap-2 rounded-lg border border-navy text-sm font-semibold hover:bg-tint"
                    >
                      <Pencil size={16} aria-hidden="true" />
                      Edit
                    </Link>
                    <button
                      type="button"
                      aria-label={`Delete ${product.name}`}
                      onClick={() => handleDelete(product)}
                      className="flex h-11 w-11 items-center justify-center border border-line text-muted hover:border-red-600 hover:text-red-700"
                    >
                      <Trash2 size={18} aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
};

export default MyListings;
