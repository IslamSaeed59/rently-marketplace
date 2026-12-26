import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getCategoryById, updateCategory, getAllCategories } from "../../../server/Api";
import { toast } from "react-toastify";
import { ChevronLeft, Save, LayoutGrid, Link as LinkIcon, Info } from "lucide-react";

const EditCategories = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    name: "",
    icon: "",
    slug: "",
    parent_id: ""
  });

  useEffect(() => {
    fetchData();
  }, [id]);

  const fetchData = async () => {
    try {
      const [allCats, currentCat] = await Promise.all([
        getAllCategories(),
        getCategoryById(id)
      ]);
      setCategories(allCats.filter(c => c.id !== parseInt(id))); // Prevent self-parenting
      setFormData({
        name: currentCat.name,
        icon: currentCat.icon || "",
        slug: currentCat.slug,
        parent_id: currentCat.parent_id || ""
      });
    } catch (error) {
      toast.error("Failed to fetch category data");
      navigate("/admin/categories");
    } finally {
      setFetching(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await updateCategory(id, {
        ...formData,
        parent_id: formData.parent_id === "" ? null : parseInt(formData.parent_id)
      });
      toast.success("Category updated successfully!");
      navigate("/admin/categories");
    } catch (error) {
      toast.error(error.message || "Failed to update category");
    } finally {
      setLoading(false);
    }
  };

  if (fetching) return <div className="flex justify-center py-20"><div className="animate-spin rounded-full h-12 w-12 border-b-2 border-navy"></div></div>;

  return (
    <div className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <button 
            onClick={() => navigate("/admin/categories")}
            className="flex items-center gap-2 text-muted hover:text-navy transition-colors mb-2 font-bold text-sm"
          >
            <ChevronLeft size={16} /> Back to Categories
          </button>
          <h1 className="text-3xl font-bold text-navy">Edit Category</h1>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white rounded-2xl p-8 border border-line shadow-sm space-y-8">
          {/* Main Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-2">
              <label htmlFor="field-category-name" className="text-sm font-bold text-navy flex items-center gap-2">
                <Info size={14} className="text-violet-deep" /> Category Name
              </label>
              <input id="field-category-name"
                required
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                placeholder="e.g. Real Estate"
                className="w-full bg-surface border border-line rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-violet/20 focus:bg-white transition-all font-medium"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="field-url-slug" className="text-sm font-bold text-navy flex items-center gap-2">
                <LinkIcon size={14} className="text-violet-deep" /> URL Slug
              </label>
              <input id="field-url-slug"
                required
                type="text"
                name="slug"
                value={formData.slug}
                onChange={handleChange}
                placeholder="real-estate"
                className="w-full bg-surface border border-line rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-violet/20 focus:bg-white transition-all font-medium"
              />
            </div>

            <div className="space-y-2">
              <label htmlFor="field-lucide-icon-name" className="text-sm font-bold text-navy flex items-center gap-2">
                <LayoutGrid size={14} className="text-violet-deep" /> Lucide Icon Name
              </label>
              <input id="field-lucide-icon-name"
                type="text"
                name="icon"
                value={formData.icon}
                onChange={handleChange}
                placeholder="Home, Car, Camera..."
                className="w-full bg-surface border border-line rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-violet/20 focus:bg-white transition-all font-medium"
              />
              <p className="text-xs text-muted font-bold pl-1">
                Use any name from Lucide React library
              </p>
            </div>

            <div className="space-y-2">
              <label htmlFor="field-parent-category" className="text-sm font-bold text-navy flex items-center gap-2">
                <LayoutGrid size={14} className="text-violet-deep" /> Parent Category
              </label>
              <select id="field-parent-category"
                name="parent_id"
                value={formData.parent_id}
                onChange={handleChange}
                className="w-full bg-surface border border-line rounded-2xl px-5 py-4 focus:outline-none focus:ring-2 focus:ring-violet/20 focus:bg-white transition-all font-medium appearance-none"
              >
                <option value="">None (Top Level)</option>
                {categories.map(cat => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Actions */}
        <div className="flex items-center justify-end gap-4">
          <button
            type="button"
            onClick={() => navigate("/admin/categories")}
            className="px-8 py-4 rounded-2xl font-bold text-muted hover:bg-tint transition-all"
          >
            Cancel
          </button>
          <button
            disabled={loading}
            type="submit"
            className="bg-navy text-white px-10 py-4 rounded-2xl font-bold flex items-center gap-2 hover:bg-black transition-all shadow-lg active:scale-95 disabled:opacity-50"
          >
            <Save size={18} />
            {loading ? "Updating..." : "Update Category"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default EditCategories;
