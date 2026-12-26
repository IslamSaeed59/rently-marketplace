import React, { useState, useRef, useEffect } from "react";
import { CloudUpload, Plus, MapPin, X, ArrowLeft } from "lucide-react";
import { getAllCategories } from "../../server/Api";
import { getProductById, updateProduct } from "../../server/ProductsApi";
import { toast } from "react-toastify";
import { useParams, useNavigate } from "react-router-dom";
import { getImageUrl } from "../../config";
import { isAdminUser } from "../../server/session";

const EditProducts = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [duration, setDuration] = useState("daily");

  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    description: "",
    price: "",
    location: "",
    deposit_amount: 0,
    is_active: true,
    is_available: true,
  });

  const [images, setImages] = useState([]); // { file, preview, id }

  const handleNavigation = () => {
    if (isAdminUser()) {
      navigate("/admin/products");
    } else {
      navigate("/");
    }
  };

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [categoriesData, product] = await Promise.all([
        getAllCategories(),
        getProductById(id),
      ]);

      setCategories(categoriesData);

      // Determine duration based on which price is set
      let currentPrice = product.price_per_day;
      let currentDuration = "daily";
      if (product.price_per_hour) {
        currentPrice = product.price_per_hour;
        currentDuration = "hourly";
      } else if (product.price_per_week) {
        currentPrice = product.price_per_week;
        currentDuration = "weekly";
      } else if (product.price_per_month) {
        currentPrice = product.price_per_month;
        currentDuration = "monthly";
      }

      setFormData({
        name: product.name,
        category_id: product.category_id,
        description: product.description,
        price: currentPrice || "",
        location: product.location,
        deposit_amount: product.deposit_amount,
        is_active: product.is_active,
        is_available: product.is_available,
      });
      setDuration(currentDuration);

      if (product.images) {
        setImages(
          product.images.map((img) => {
            return {
              preview: getImageUrl(img.image_url),
              image_url: img.image_url,
              id: img.id,
            };
          })
        );
      }
    } catch (error) {
      console.error("Error fetching product data:", error);
      toast.error("Failed to load product details");
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleFiles = (files) => {
    if (!files) return;
    const newImages = Array.from(files).map((file) => ({
      file,
      preview: URL.createObjectURL(file),
    }));
    setImages((prev) => [...prev, ...newImages].slice(0, 10));
  };

  const removeImage = (index) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async () => {
    if (!formData.name || !formData.category_id || !formData.price) {
      toast.error("Please fill in all required fields");
      return;
    }

    setUpdating(true);
    try {
      const productData = {
        ...formData,
        price_per_hour: duration === "hourly" ? formData.price : null,
        price_per_day: duration === "daily" ? formData.price : null,
        price_per_week: duration === "weekly" ? formData.price : null,
        price_per_month: duration === "monthly" ? formData.price : null,
        images: JSON.stringify(
          images.filter((img) => !img.file).map(({ image_url }) => ({ image_url })),
        ),
      };

      const data = new FormData();
      Object.entries(productData).forEach(([key, value]) => data.append(key, value ?? ""));
      images.forEach((img) => img.file && data.append("images", img.file));

      await updateProduct(id, data);
      toast.success("Product updated successfully!");
      handleNavigation();
    } catch (error) {
      console.error("Error updating product:", error);
      toast.error(error.message || "Failed to update product");
    } finally {
      setUpdating(false);
    }
  };

  if (loading)
    return (
      <div className="flex justify-center items-center h-64">Loading...</div>
    );

  return (
    <div className="min-h-screen bg-surface">
      <main className="flex-1 py-10 px-20 max-w-[960px] mx-auto w-full">
        <button
          onClick={handleNavigation}
          className="flex items-center gap-2 text-muted hover:text-navy mb-6 transition-colors"
        >
          <ArrowLeft size={18} />
          <span>Back to Inventory</span>
        </button>

        <h1 className="text-2xl font-bold mb-8 text-navy">Edit Product</h1>

        {/* Drop Zone */}
        <div
          className="border-2 border-dashed rounded-2xl text-center cursor-pointer mb-6 px-10 py-12 transition-all duration-[220ms] hover:border-violet-deep"
          style={{
            borderColor: "#6D4AE0",
            background: "rgba(99, 102, 241, 0.04)",
          }}
          aria-label="Add photos"
              onClick={() => fileInputRef.current.click()}
        >
          <div
            className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-4"
            style={{ background: "rgba(99, 102, 241, 0.15)", color: "#6D4AE0" }}
          >
            <CloudUpload size={24} />
          </div>
          <h3 className="text-base font-semibold mb-1 text-navy">
            Drag and drop your photos here
          </h3>
          <p className="text-sm text-muted">
            Or click to browse files (Up to 10 images)
          </p>
          <input
            ref={fileInputRef}
            type="file"
            multiple
            accept="image/*"
            className="hidden"
            onChange={(e) => handleFiles(e.target.files)}
          />
        </div>

        {/* Image Previews */}
        <div className="flex flex-wrap gap-4 mb-8">
          {images.map((img, i) => (
            <div
              key={i}
              className="relative group w-[100px] h-[100px] rounded-lg border-2 flex items-center justify-center overflow-hidden"
              style={{
                background: "rgba(99, 102, 241, 0.1)",
                borderColor: "rgba(99, 102, 241, 0.2)",
              }}
            >
              <img
                src={img.preview}
                alt=""
                className="w-full h-full object-cover"
              />
              <button
                aria-label={`Remove photo ${i + 1}`}
                onClick={(e) => {
                  e.stopPropagation();
                  removeImage(i);
                }}
                className="absolute top-1 right-1 bg-white rounded-full p-1 shadow-md "
              >
                <X size={14} className="text-red-500" />
              </button>
            </div>
          ))}
          {images.length < 10 && (
            <button
              aria-label="Add photos"
              onClick={() => fileInputRef.current.click()}
              className="w-[100px] h-[100px] rounded-lg border-2 border-dashed flex items-center justify-center text-xl cursor-pointer bg-white transition-all duration-[220ms] hover:border-violet-deep hover:text-violet-deep"
              style={{ borderColor: "#CBD5E1", color: "#526077" }}
            >
              <Plus size={24} />
            </button>
          )}
        </div>

        {/* Form Section */}
        <div
          className="bg-white rounded-2xl px-10 py-8 mb-8"
          style={{ boxShadow: "0 4px 20px rgba(0,0,0,0.05)" }}
        >
          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="field-product-title" className="block text-sm font-semibold mb-2 text-muted">
                Product Title
              </label>
              <input id="field-product-title"
                type="text"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg border border-line focus:border-violet-deep outline-none transition-all"
              />
            </div>
            <div>
              <label htmlFor="field-category" className="block text-sm font-semibold mb-2 text-muted">
                Category
              </label>
              <select id="field-category"
                name="category_id"
                value={formData.category_id}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg border border-line focus:border-violet-deep outline-none transition-all"
              >
                <option value="">Select Category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mb-6">
            <label htmlFor="field-description" className="block text-sm font-semibold mb-2 text-muted">
              Description
            </label>
            <textarea id="field-description"
              name="description"
              value={formData.description}
              onChange={handleInputChange}
              rows={4}
              className="w-full px-4 py-3 rounded-lg border border-line focus:border-violet-deep outline-none transition-all resize-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="field-price-egp" className="block text-sm font-semibold mb-2 text-muted">
                Price (EGP)
              </label>
              <input id="field-price-egp"
                type="number"
                name="price"
                value={formData.price}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg border border-line focus:border-violet-deep outline-none transition-all"
                placeholder="0.00"
              />
            </div>
            <div>
              <label htmlFor="field-location-pickup" className="block text-sm font-semibold mb-2 text-muted">
                Location & Pickup
              </label>
              <div className="relative">
                <MapPin
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-muted"
                />
                <input id="field-location-pickup"
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="w-full pl-12 pr-4 py-3 rounded-lg border border-line focus:border-violet-deep outline-none transition-all"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-6 mb-6">
            <div>
              <label htmlFor="field-security-deposit-egp" className="block text-sm font-semibold mb-2 text-muted">
                Security Deposit (EGP)
              </label>
              <input id="field-security-deposit-egp"
                type="number"
                name="deposit_amount"
                value={formData.deposit_amount}
                onChange={handleInputChange}
                className="w-full px-4 py-3 rounded-lg border border-line focus:border-violet-deep outline-none transition-all"
              />
            </div>
            <div className="flex flex-wrap items-end gap-6 pb-3">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_available"
                  checked={formData.is_available}
                  onChange={handleInputChange}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium text-muted">
                  Available for rent
                </span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  name="is_active"
                  checked={formData.is_active}
                  onChange={handleInputChange}
                  className="w-4 h-4"
                />
                <span className="text-sm font-medium text-muted">
                  Publicly Visible
                </span>
              </label>
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold mb-3 text-muted">
              Rental Price Basis
            </label>
            <div className="flex flex-wrap gap-x-6 gap-y-3">
              {["hourly", "daily", "weekly", "monthly"].map((d) => (
                <label
                  key={d}
                  className="flex items-center gap-3 cursor-pointer group"
                >
                  <input
                    type="radio"
                    name="duration"
                    value={d}
                    checked={duration === d}
                    onChange={() => setDuration(d)}
                    className="peer sr-only"
                  />
                  <div className="w-5 h-5 border-2 border-line rounded-full peer-checked:border-navy transition-all relative flex items-center justify-center">
                    <div className="w-2.5 h-2.5 bg-navy rounded-full scale-0 peer-checked:scale-100 transition-all"></div>
                  </div>
                  <span className="text-sm font-medium text-muted group-hover:text-navy transition-colors">
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        <button
          onClick={handleSubmit}
          disabled={updating}
          className="w-full md:w-auto md:px-24 block mx-auto font-bold text-lg rounded-lg py-4 cursor-pointer transition-all duration-[220ms] hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed"
          style={{
            background: "#050F2A",
            color: "#FFFFFF",
            boxShadow: "0 10px 25px rgba(5, 15, 42, 0.2)",
          }}
        >
          {updating ? "Saving Changes..." : "Update Product"}
        </button>
      </main>
    </div>
  );
};

export default EditProducts;
