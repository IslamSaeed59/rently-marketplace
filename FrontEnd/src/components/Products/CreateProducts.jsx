import React, { useState, useRef, useEffect } from "react";
import { CloudUpload, Plus, MapPin, X } from "lucide-react";
import { createProduct } from "../../server/ProductsApi";
import { getAllCategories, getProfile } from "../../server/Api";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import { isAdminUser } from "../../server/session";

const CreateProducts = () => {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [duration, setDuration] = useState("daily");
  const [formData, setFormData] = useState({
    name: "",
    category_id: "",
    description: "",
    price: "",
    location: "",
    deposit_amount: 0,
  });
  const [selectedMainCategory, setSelectedMainCategory] = useState("");

  const [images, setImages] = useState([]); // { file, preview }
  const [profileComplete, setProfileComplete] = useState(true);

  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      const response = await getAllCategories();
      setCategories(response);

      // Fetch actual profile to ensure location is set
      const profileData = await getProfile();
      if (profileData) {
        const { city, governorate } = profileData;
        if (!city || !governorate) {
          setProfileComplete(false);
          toast.warning("Please complete your profile location (City & Governorate) before creating a product.");
        } else {
          setProfileComplete(true);
          setFormData((prev) => ({ 
            ...prev, 
            location: `${city}, ${governorate}` 
          }));
        }
      }
    } catch (error) {
      console.error("Error fetching categories or profile:", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleMainCategoryChange = (e) => {
    const value = e.target.value;
    setSelectedMainCategory(value);
    setFormData((prev) => ({ ...prev, category_id: value }));
  };

  const handleSubCategoryChange = (e) => {
    const value = e.target.value;
    setFormData((prev) => ({ 
      ...prev, 
      category_id: value || selectedMainCategory 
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

  const onDrop = (e) => {
    e.preventDefault();
    handleFiles(e.dataTransfer.files);
  };

  const handleSubmit = async () => {
    if (!profileComplete) {
      toast.error("You must complete your profile location first.");
      navigate("/profile");
      return;
    }

    if (!formData.name || !formData.category_id || !formData.price) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      data.append("name", formData.name);
      data.append("category_id", formData.category_id);
      
      const selectedCategory = categories.find(c => c.id.toString() === formData.category_id.toString());
      data.append("category_name", selectedCategory ? selectedCategory.name : "Uncategorized");

      data.append("description", formData.description);
      data.append("location", formData.location);
      data.append("deposit_amount", formData.deposit_amount);

      if (duration === "hourly") data.append("price_per_hour", formData.price);
      if (duration === "daily") data.append("price_per_day", formData.price);
      if (duration === "weekly") data.append("price_per_week", formData.price);
      if (duration === "monthly") data.append("price_per_month", formData.price);

      images.forEach((img) => {
        data.append("images", img.file);
      });

      await createProduct(data);
      toast.success("Product published successfully!");
      
      if (isAdminUser()) {
        navigate("/admin/products");
      } else {
        navigate("/");
      }
    } catch (error) {
      console.error("Error publishing product:", error);
      toast.error("Failed to publish product");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-surface">
      <main className="flex-1 py-10 px-20 max-w-[960px] mx-auto w-full">
        <h1 className="text-2xl font-bold mb-8 text-navy">
          List a New Product
        </h1>

        {/* Drop Zone */}
        <div
          className="border-2 border-dashed rounded-2xl text-center cursor-pointer mb-6 px-10 py-12 transition-all duration-[220ms] hover:border-violet-deep"
          style={{
            borderColor: "#6D4AE0",
            background: "rgba(99, 102, 241, 0.04)",
          }}
          aria-label="Add photos"
              onClick={() => fileInputRef.current.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={onDrop}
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
          {/* Row 1: Title + Category */}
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
                placeholder="What are you renting?"
              />
            </div>
            <div>
              <label htmlFor="field-category" className="block text-sm font-semibold mb-2 text-muted">
                Category
              </label>
              <div className="grid grid-cols-1 gap-4">
                {/* Main Category */}
                <select id="field-category"
                  value={selectedMainCategory}
                  onChange={handleMainCategoryChange}
                  className="w-full px-4 py-3 rounded-lg border border-line focus:border-violet-deep outline-none transition-all appearance-none bg-no-repeat bg-[right_1rem_center]"
                >
                  <option value="">Select Main Category</option>
                  {categories
                    .filter((cat) => !cat.parent_id)
                    .map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                </select>

                {/* Sub Category - Only shows if main category is selected and has children */}
                {selectedMainCategory && categories.some(c => c.parent_id?.toString() === selectedMainCategory.toString()) && (
                  <select
                    aria-label="Sub category"
                    onChange={handleSubCategoryChange}
                    className="w-full px-4 py-3 rounded-lg border border-line focus:border-violet-deep outline-none transition-all appearance-none bg-no-repeat bg-[right_1rem_center]"
                  >
                    <option value="">Select Sub Category (Optional)</option>
                    {categories
                      .filter((cat) => cat.parent_id?.toString() === selectedMainCategory.toString())
                      .map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                  </select>
                )}
              </div>
            </div>
          </div>

          {/* Description */}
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
              placeholder="Describe your product in detail (condition, specs, rules)..."
            />
          </div>

          {/* Row 2: Price + Location */}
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
                min="0"
                step="0.01"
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
                  readOnly
                  className="w-full pl-12 pr-4 py-3 rounded-lg border border-line bg-surface text-muted cursor-not-allowed outline-none transition-all"
                  placeholder={profileComplete ? "City or full address" : "Please set location in profile"}
                />
              </div>
            </div>
          </div>

          {/* Row 3: Deposit Amount */}
          <div className="mb-6">
            <label htmlFor="field-security-deposit-egp" className="block text-sm font-semibold mb-2 text-muted">
              Security Deposit (EGP)
            </label>
            <input id="field-security-deposit-egp"
              type="number"
              name="deposit_amount"
              value={formData.deposit_amount}
              onChange={handleInputChange}
              className="w-full px-4 py-3 rounded-lg border border-line focus:border-violet-deep outline-none transition-all"
              placeholder="0.00"
              min="0"
              step="0.01"
            />
          </div>

          {/* Duration */}
          <div>
            <label className="block text-sm font-semibold mb-3 text-muted">
              Rental Price Basis
            </label>
            <div className="flex flex-wrap gap-x-8 gap-y-3">
              {["hourly", "daily", "weekly", "monthly"].map((d) => (
                <label
                  key={d}
                  className="flex items-center gap-3 cursor-pointer group"
                >
                  <div className="relative flex items-center justify-center">
                    <input
                      type="radio"
                      name="duration"
                      value={d}
                      checked={duration === d}
                      onChange={() => setDuration(d)}
                      className="peer sr-only"
                    />
                    <div className="w-5 h-5 border-2 border-line rounded-full peer-checked:border-navy transition-all"></div>
                    <div className="absolute w-2.5 h-2.5 bg-navy rounded-full scale-0 peer-checked:scale-100 transition-all"></div>
                  </div>
                  <span className="text-sm font-medium text-muted group-hover:text-navy transition-colors">
                    {d.charAt(0).toUpperCase() + d.slice(1)}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Publish Button */}
        <button
          onClick={handleSubmit}
          disabled={loading || !profileComplete}
          className="w-full md:w-auto md:px-24 block mx-auto font-bold text-lg rounded-lg py-4 cursor-pointer transition-all duration-[220ms] hover:-translate-y-1 disabled:opacity-70 disabled:cursor-not-allowed"
          style={{
            background: "#050F2A",
            color: "#FFFFFF",
            boxShadow: "0 10px 25px rgba(5, 15, 42, 0.2)",
          }}
        >
          {loading ? "Publishing..." : profileComplete ? "Publish Product" : "Complete Profile First"}
        </button>
      </main>
    </div>
  );
};

export default CreateProducts;
