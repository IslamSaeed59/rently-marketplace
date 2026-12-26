const Product = require("../../Models/products/Products");

const { uploadFiles } = require("../../../Config/cloudinary");

const MAX_IMAGES = 10;

const toPrice = (value) => {
  const price = Math.round(Number(value) * 100) / 100;
  return price > 0 && price <= 1000000 ? price : null;
};

// Keep only the fields a seller may set. Returns { error } when invalid.
const readProductFields = (body) => {
  const fields = {
    name: String(body.name || "").trim().slice(0, 200),
    description: String(body.description || "").slice(0, 5000),
    category_id: Number(body.category_id) || null,
    price_per_hour: toPrice(body.price_per_hour),
    price_per_day: toPrice(body.price_per_day),
    price_per_week: toPrice(body.price_per_week),
    price_per_month: toPrice(body.price_per_month),
    deposit_amount: toPrice(body.deposit_amount) || 0,
    location: String(body.location || "").trim().slice(0, 150),
  };
  if (!fields.name || !fields.category_id) return { error: "Name and category are required" };
  if (!["hour", "day", "week", "month"].some((unit) => fields[`price_per_${unit}`])) {
    return { error: "A price is required" };
  }
  return { fields };
};

const isOn = (value, current) =>
  value === undefined ? Boolean(current) : [true, 1, "1", "true"].includes(value);

const parseList = (value) => {
  if (value === undefined || Array.isArray(value)) return value;
  try {
    const list = JSON.parse(value);
    return Array.isArray(list) ? list : undefined;
  } catch {
    return undefined;
  }
};

const toImageRows = (urls) =>
  urls.map((image_url, i) => ({ image_url, is_primary: i === 0, sort_order: i }));

const createProduct = async (req, res) => {
  try {
    const { fields, error } = readProductFields(req.body);
    if (error) return res.status(400).json({ message: error });

    const urls = await uploadFiles(req.files, "products");
    const productId = await Product.create(
      { ...fields, seller_id: req.user.id },
      toImageRows(urls),
    );
    res.status(201).json({ message: "Product created successfully", productId });
  } catch (error) {
    if (error.status) throw error;
    console.error("Create Product Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getAllProducts = async (req, res) => {
  try {
    const filters = {
      category_id: req.query.category_id,
      seller_id: req.query.seller_id,
      name: req.query.name,
      seller_name: req.query.seller_name,
      showAll: Boolean(req.user?.isAdmin),
    };
    const products = await Product.findAll(filters);
    res.status(200).json(products);
  } catch (error) {
    console.error("Get All Products Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const product = await Product.findById(id);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }
    res.status(200).json(product);
  } catch (error) {
    console.error("Get Product By ID Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const getMyListings = async (req, res) => {
  try {
    const seller_id = req.user.userId || req.user.id;
    if (!seller_id) {
      return res.status(401).json({ message: "User ID not found in token" });
    }
    const products = await Product.findBySellerId(seller_id);
    res.status(200).json(products);
  } catch (error) {
    console.error("Get My Listings Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const updateProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId || req.user.id;

    const existingProduct = await Product.findById(id);
    if (!existingProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check ownership or admin
    if (existingProduct.seller_id !== userId && !req.user.isAdmin) {
      return res.status(403).json({ message: "You are not authorized to update this product" });
    }

    const { fields, error } = readProductFields(req.body);
    if (error) return res.status(400).json({ message: error });

    // `images` lists the current photos to keep, in order. Only URLs that already
    // belong to this product are accepted; new photos arrive as files.
    let imageRows;
    const requested = parseList(req.body.images);
    if (requested || req.files?.length) {
      const current = new Set(existingProduct.images.map((img) => img.image_url));
      const kept = (requested || existingProduct.images)
        .map((img) => img?.image_url)
        .filter((url) => current.has(url));
      const added = await uploadFiles(req.files, "products");
      imageRows = toImageRows([...kept, ...added].slice(0, MAX_IMAGES));
    }

    await Product.update(
      id,
      {
        ...fields,
        is_available: isOn(req.body.is_available, existingProduct.is_available),
        is_active: isOn(req.body.is_active, existingProduct.is_active),
        // Only an admin can feature a product
        is_featured: req.user.isAdmin
          ? isOn(req.body.is_featured, existingProduct.is_featured)
          : Boolean(existingProduct.is_featured),
      },
      imageRows,
    );
    res.status(200).json({ message: "Product updated successfully" });
  } catch (error) {
    if (error.status) throw error;
    console.error("Update Product Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.userId || req.user.id;

    const existingProduct = await Product.findById(id);
    if (!existingProduct) {
      return res.status(404).json({ message: "Product not found" });
    }

    // Check ownership or admin
    if (existingProduct.seller_id !== userId && !req.user.isAdmin) {
      return res.status(403).json({ message: "You are not authorized to delete this product" });
    }

    const success = await Product.delete(id);
    if (success) {
      res.status(200).json({ message: "Product deleted successfully" });
    } else {
      res.status(400).json({ message: "Failed to delete product" });
    }
  } catch (error) {
    console.error("Delete Product Error:", error);
    res.status(500).json({ message: "Internal server error" });
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  getMyListings,
  updateProduct,
  deleteProduct,
};
