import React, { useState, useEffect } from "react";
import { getAllProducts, deleteProduct, updateProduct } from "../../server/ProductsApi";
import { getAllCategories } from "../../server/Api";
import { Plus, Edit, Trash2, MapPin, Search, Filter , Star } from "lucide-react";
import { Link } from "react-router-dom";
import { toast } from "react-toastify";
import { getImageUrl } from "../../config";

const Products = () => {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    name: "",
    seller_name: "",
    category_id: "",
  });

  useEffect(() => {
    fetchProducts();
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const data = await getAllCategories();
      setCategories(data);
    } catch (error) {
      console.error("Error fetching categories:", error);
    }
  };

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const data = await getAllProducts(filters);
      setProducts(data);
    } catch (error) {
      console.error("Error fetching products:", error);
      toast.error("Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  const handleApplyFilters = () => {
    fetchProducts();
  };

  const handleDelete = async (id) => {
    if (window.confirm("Are you sure you want to delete this product?")) {
      try {
        await deleteProduct(id);
        toast.success("Product deleted successfully");
        setProducts(products.filter((p) => p.id !== id));
      } catch (error) {
        console.error("Error deleting product:", error);
        toast.error("Failed to delete product");
      }
    }
  };

  const handleToggleFeatured = async (product) => {
    try {
      const updatedProduct = {
        ...product,
        is_featured: product.is_featured ? 0 : 1
      };
      await updateProduct(product.id, updatedProduct);
      toast.success(updatedProduct.is_featured ? "Product featured!" : "Featured status removed");
      setProducts(products.map(p => p.id === product.id ? { ...p, is_featured: updatedProduct.is_featured } : p));
    } catch (error) {
      console.error("Error updating featured status:", error);
      toast.error("Failed to update featured status");
    }
  };

  // Filtering is now handled on the server side

  if (loading)
    return (
      <div className="flex justify-center items-center h-64 text-navy">
        Loading products...
      </div>
    );

  return (
    <div className="py-10 px-8 max-w-[1400px] mx-auto">
      {/* Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-navy">
            Product Inventory
          </h1>
          <p className="text-muted mt-1">
            Manage your listings, prices, and availability
          </p>
        </div>
        <Link
          to="/products/create"
          className="flex items-center gap-2 bg-navy text-white px-6 py-3 rounded-lg font-semibold hover:-translate-y-1 transition-all shadow-lg active:scale-95"
        >
          <Plus size={20} />
          <span>Add New Product</span>
        </Link>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-line mb-6 flex flex-col md:flex-row gap-4 items-center">
        <div className="relative flex-1 w-full">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            name="name"
            placeholder="Search product name..."
            className="w-full pl-12 pr-4 py-2.5 bg-surface border border-line rounded-lg focus:outline-none focus:border-navy transition-all"
            value={filters.name}
            onChange={handleFilterChange}
          />
        </div>

        <div className="relative flex-1 w-full">
          <Search
            size={18}
            className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
          />
          <input
            type="text"
            name="seller_name"
            placeholder="Search seller name..."
            className="w-full pl-12 pr-4 py-2.5 bg-surface border border-line rounded-lg focus:outline-none focus:border-navy transition-all"
            value={filters.seller_name}
            onChange={handleFilterChange}
          />
        </div>

        <div className="relative flex-1 w-full">
          <select
            name="category_id"
            className="w-full px-4 py-2.5 bg-surface border border-line rounded-lg focus:outline-none focus:border-navy transition-all text-muted appearance-none"
            value={filters.category_id}
            onChange={handleFilterChange}
          >
            <option value="">All Categories</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <button 
          onClick={handleApplyFilters}
          className="flex items-center gap-2 px-6 py-2.5 bg-navy text-white rounded-lg hover:bg-navy transition-colors whitespace-nowrap font-medium"
        >
          <Filter size={18} />
          <span>Apply Filters</span>
        </button>
      </div>

      {/* Table Container */}
      <div className="bg-white rounded-2xl border border-line overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface border-bottom border-line">
                <th className="px-6 py-4 text-sm font-bold text-muted first-letter:uppercase">
                  Product & Seller
                </th>
                <th className="px-6 py-4 text-sm font-bold text-muted first-letter:uppercase">
                  Category
                </th>
                <th className="px-6 py-4 text-sm font-bold text-muted first-letter:uppercase">
                  Rate
                </th>
                <th className="px-6 py-4 text-sm font-bold text-muted first-letter:uppercase">
                  Deposit
                </th>
                <th className="px-6 py-4 text-sm font-bold text-muted first-letter:uppercase">
                  Location
                </th>
                <th className="px-6 py-4 text-sm font-bold text-muted first-letter:uppercase">
                  Status
                </th>
                <th className="px-6 py-4 text-sm font-bold text-muted first-letter:uppercase text-right">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-surface">
              {products.length === 0 ? (
                <tr>
                  <td
                    colSpan="7"
                    className="px-6 py-20 text-center text-muted"
                  >
                    No products found matching your search.
                  </td>
                </tr>
              ) : (
                products.map((product) => (
                  <tr
                    key={product.id}
                    className="hover:bg-surface transition-colors group"
                  >
                    {/* Product, Image & Seller */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-lg bg-surface overflow-hidden flex-shrink-0 border border-line">
                          <img
                            src={
                              getImageUrl(product.primary_image)
                            }
                            alt={product.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div>
                          <p className="font-bold text-navy group-hover:text-violet-deep transition-colors">
                            {product.name}
                          </p>
                          <p className="text-xs text-muted mb-1">
                            ID: #{product.id.toString().padStart(5, "0")}
                          </p>
                          <p className="text-xs text-muted">
                            <span className="font-medium text-muted">
                              {product.seller_name || "Unknown"}
                            </span>
                            <span className="text-muted ml-1">
                              (Seller ID: #{product.seller_id})
                            </span>
                          </p>
                        </div>
                      </div>
                    </td>

                    {/* Category */}
                    <td className="px-6 py-4">
                      <span className="text-sm text-muted bg-surface px-2.5 py-1 rounded-full font-medium">
                        {product.category_name || "Uncategorized"}
                      </span>
                    </td>

                    {/* Rate */}
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="font-bold text-navy">
                          {product.price_per_hour ||
                            product.price_per_day ||
                            product.price_per_week ||
                            product.price_per_month ||
                            "0"}{" "}
                          EGP
                        </span>
                        <span className="text-xs text-muted">
                          {product.price_per_hour
                            ? "/hour"
                            : product.price_per_day
                              ? "/day"
                              : product.price_per_week
                                ? "/week"
                                : product.price_per_month
                                  ? "/month"
                                  : ""}
                        </span>
                      </div>
                    </td>

                    {/* Deposit */}
                    <td className="px-6 py-4 text-muted font-medium">
                      {product.deposit_amount
                        ? `${product.deposit_amount} EGP`
                        : "No Deposit"}
                    </td>

                    {/* Location */}
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1.5 text-sm text-muted">
                        <MapPin size={14} className="text-muted" />
                        <span className="line-clamp-1 max-w-[150px]">
                          {product.location || "N/A"}
                        </span>
                      </div>
                    </td>

                    {/* Status */}
                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1.5">
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-2 h-2 rounded-full ${product.is_active ? "bg-green-700" : "bg-red-600"}`}
                          ></div>
                          <span
                            className={`text-sm font-bold ${product.is_active ? "text-green-700" : "text-red-600"}`}
                          >
                            {product.is_active ? "Visible" : "Hidden"}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <div
                            className={`w-2 h-2 rounded-full ${product.is_available ? "bg-violet-deep" : "bg-muted"}`}
                          ></div>
                          <span
                            className={`text-xs font-medium ${product.is_available ? "text-violet-deep" : "text-muted"}`}
                          >
                            {product.is_available ? "Available" : "Unavailable"}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 text-right">
                      <div className="flex justify-end gap-2">
                        <button
                          onClick={() => handleToggleFeatured(product)}
                          className={`p-2 rounded-full transition-all ${product.is_featured ? "text-yellow-500 bg-yellow-50" : "text-muted hover:text-yellow-500 hover:bg-yellow-50"}`}
                          title={product.is_featured ? "Remove from Featured" : "Mark as Featured"}
                        >
                          <Star size={18} className={product.is_featured ? "fill-current" : ""} />
                        </button>
                        <Link
                          to={`/products/edit/${product.id}`}
                          className="p-2 text-muted hover:text-navy hover:bg-surface rounded-full transition-all"
                          title="Edit"
                        >
                          <Edit size={18} />
                        </Link>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 text-muted hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
                          title="Delete"
                        >
                          <Trash2 size={18} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default Products;
