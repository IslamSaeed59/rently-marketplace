import { useEffect, useState } from "react";
import { PackageOpen } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import locations from "../../locations.json";
import { getAllCategories } from "../../server/Api";
import { getAllProducts } from "../../server/ProductsApi";
import EmptyState from "../Products/EmptyState";
import ProductGrid from "../Products/ProductGrid";

const FIELD = "h-12 w-full border border-line bg-white px-3 text-base text-navy disabled:bg-tint disabled:text-muted";

const NO_FILTERS = { name: "", governorate: "", city: "" };

const CategoriesProducts = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState(NO_FILTERS);

  useEffect(() => {
    Promise.all([getAllCategories(), getAllProducts()])
      .then(([groups, items]) => {
        setCategories(groups);
        setProducts(items.filter((item) => item.is_active));
      })
      .catch((error) => {
        console.error("Error fetching category products:", error);
        toast.error("Failed to load products");
      })
      .finally(() => setLoading(false));
  }, []);

  const category = categories.find((item) => item.slug === slug);
  const cities = locations.governorates.find((item) => item.name === filters.governorate)?.cities || [];
  const change = (values) => setFilters((current) => ({ ...current, ...values }));

  const matches = (product) =>
    product.name.toLowerCase().includes(filters.name.trim().toLowerCase()) &&
    (!filters.governorate || product.location?.includes(filters.governorate)) &&
    (!filters.city || product.location?.includes(filters.city));

  // The category itself first, then each of its subcategories.
  const groups = category
    ? [category, ...categories.filter((item) => item.parent_id === category.id)]
        .map((group) => ({
          ...group,
          products: products.filter((item) => item.category_id === group.id && matches(item)),
        }))
        .filter((group) => group.products.length > 0)
    : [];

  return (
    <div className="min-h-screen bg-surface pb-16">
      <div className="page pt-10">
        <nav aria-label="Breadcrumb" className="mb-3 text-sm text-muted">
          <Link to="/" className="hover:text-navy hover:underline">
            Home
          </Link>
          <span aria-hidden="true"> / </span>
          <span className="text-navy">{category?.name || "Category"}</span>
        </nav>
        <h1 className="text-3xl font-bold">{category?.name || (loading ? "Loading..." : "Category not found")}</h1>

        <div className="my-8 grid gap-4 rounded-2xl border border-line bg-white p-4 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm font-medium">
            <span className="mb-1.5 block">Name</span>
            <input
              type="search"
              value={filters.name}
              onChange={(event) => change({ name: event.target.value })}
              placeholder="Search in this category"
              className={`${FIELD} placeholder:text-muted`}
            />
          </label>
          <label className="text-sm font-medium">
            <span className="mb-1.5 block">Governorate</span>
            <select
              value={filters.governorate}
              onChange={(event) => change({ governorate: event.target.value, city: "" })}
              className={FIELD}
            >
              <option value="">All governorates</option>
              {locations.governorates.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            <span className="mb-1.5 block">City</span>
            <select
              value={filters.city}
              disabled={!filters.governorate}
              onChange={(event) => change({ city: event.target.value })}
              className={FIELD}
            >
              <option value="">{filters.governorate ? "All cities" : "Choose a governorate first"}</option>
              {cities.map((item) => (
                <option key={item.id} value={item.name}>
                  {item.name}
                </option>
              ))}
            </select>
          </label>
          <label className="text-sm font-medium">
            <span className="mb-1.5 block">Category</span>
            <select value={slug} onChange={(event) => navigate(`/category/${event.target.value}`)} className={FIELD}>
              {categories
                .filter((item) => !item.parent_id || item.slug === slug)
                .map((item) => (
                  <option key={item.id} value={item.slug}>
                    {item.name}
                  </option>
                ))}
            </select>
          </label>
        </div>

        {loading ? (
          <ProductGrid products={[]} loading />
        ) : groups.length === 0 ? (
          <EmptyState icon={PackageOpen} title="No products here" text="Change the filters, or look at everything on Rently.">
            <Link
              to="/search"
              className="inline-flex min-h-11 items-center rounded-lg bg-navy px-6 font-semibold text-white hover:bg-navy-soft"
            >
              See all products
            </Link>
          </EmptyState>
        ) : (
          <div className="space-y-12">
            {groups.map((group) => (
              <section key={group.id}>
                <h2 className="mb-5 text-xl font-bold">{group.name}</h2>
                <ProductGrid products={group.products} />
              </section>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoriesProducts;
