const pool = require("../../../Config/db");

// Ratings come from the reviews table. A product nobody reviewed has no
// average (null) and a count of 0.
const RATING_FIELDS = `
  (SELECT ROUND(AVG(r.rating), 1) FROM product_reviews r WHERE r.product_id = p.id) AS rating_avg,
  (SELECT COUNT(*) FROM product_reviews r WHERE r.product_id = p.id) AS rating_count,
  (s.verification_status = 'verified') AS seller_verified`;

// MySQL returns averages as text.
const withRating = (row) => ({
  ...row,
  rating_avg: row.rating_avg === null ? null : Number(row.rating_avg),
  rating_count: Number(row.rating_count),
});

const Product = {
  create: async (productData, images) => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const {
        seller_id,
        category_id,
        name,
        description,
        price_per_hour,
        price_per_day,
        price_per_week,
        price_per_month,
        deposit_amount,
        location,
      } = productData;

      const [productResult] = await connection.query(
        `INSERT INTO products 
        (seller_id, category_id, name, description, price_per_hour, price_per_day, price_per_week, price_per_month, deposit_amount, location) 
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          seller_id,
          category_id,
          name,
          description,
          price_per_hour,
          price_per_day,
          price_per_week,
          price_per_month,
          deposit_amount,
          location,
        ],
      );

      const productId = productResult.insertId;

      if (images && images.length > 0) {
        const imageQueries = images.map((img) => [
          productId,
          img.image_url,
          img.is_primary || false,
          img.sort_order || 0,
        ]);
        await connection.query(
          "INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES ?",
          [imageQueries],
        );
      }

      await connection.commit();
      return productId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  findAll: async (filters = {}) => {
    let query = `
      SELECT p.*, pi.image_url as primary_image, c.name as category_name, 
             CONCAT(s.Firstname, ' ', s.LastName) as seller_name, pr.profile_image as seller_image,
             ${RATING_FIELDS}
      FROM products p 
      LEFT JOIN product_images pi ON p.id = pi.product_id AND pi.is_primary = TRUE 
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users s ON p.seller_id = s.id
      LEFT JOIN profiles pr ON s.id = pr.user_id
      WHERE 1=1
    `;
    const params = [];

    if (!filters.showAll) {
      query += " AND p.is_active = TRUE";
    }

    if (filters.category_id) {
      query += " AND p.category_id = ?";
      params.push(filters.category_id);
    }

    if (filters.seller_id) {
      query += " AND p.seller_id = ?";
      params.push(filters.seller_id);
    }

    if (filters.name) {
      query += " AND p.name LIKE ?";
      params.push(`%${filters.name}%`);
    }

    if (filters.seller_name) {
      query += " AND CONCAT(s.Firstname, ' ', s.LastName) LIKE ?";
      params.push(`%${filters.seller_name}%`);
    }

    query += " ORDER BY p.created_at DESC, p.id DESC";
    const [rows] = await pool.query(query, params);
    return rows.map(withRating);
  },

  findBySellerId: async (sellerId) => {
    let query = `
      SELECT p.*, pi.image_url as primary_image, c.name as category_name, 
             CONCAT(s.Firstname, ' ', s.LastName) as seller_name, pr.profile_image as seller_image,
             ${RATING_FIELDS}
      FROM products p 
      LEFT JOIN product_images pi ON p.id = pi.product_id AND pi.is_primary = TRUE 
      LEFT JOIN categories c ON p.category_id = c.id
      LEFT JOIN users s ON p.seller_id = s.id
      LEFT JOIN profiles pr ON s.id = pr.user_id
      WHERE p.seller_id = ?
    `;
    const [rows] = await pool.query(query, [sellerId]);
    return rows.map(withRating);
  },

  findById: async (id) => {
    const [products] = await pool.query(
      `SELECT p.*, c.name as category_name, 
              CONCAT(s.Firstname, ' ', s.LastName) as seller_name, pr.profile_image as seller_image,
             ${RATING_FIELDS}
       FROM products p 
       LEFT JOIN categories c ON p.category_id = c.id
       LEFT JOIN users s ON p.seller_id = s.id
       LEFT JOIN profiles pr ON s.id = pr.user_id
       WHERE p.id = ?`,
      [id]
    );
    if (products.length === 0) return null;

    const [images] = await pool.query(
      "SELECT id, image_url, is_primary, sort_order FROM product_images WHERE product_id = ? ORDER BY sort_order ASC",
      [id],
    );

    return { ...withRating(products[0]), images };
  },

  update: async (id, productData, images) => {
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      const {
        category_id,
        name,
        description,
        price_per_hour,
        price_per_day,
        price_per_week,
        price_per_month,
        deposit_amount,
        location,
        is_available,
        is_active,
      } = productData;

      await connection.query(
        `UPDATE products SET 
          category_id = ?, name = ?, description = ?, price_per_hour = ?, 
          price_per_day = ?, price_per_week = ?, price_per_month = ?, deposit_amount = ?, 
          location = ?, is_available = ?, is_active = ?, is_featured = ? 
        WHERE id = ?`,
        [
          category_id,
          name,
          description,
          price_per_hour,
          price_per_day,
          price_per_week,
          price_per_month,
          deposit_amount,
          location,
          is_available,
          is_active,
          productData.is_featured,
          id,
        ],
      );

      if (images) {
        await connection.query(
          "DELETE FROM product_images WHERE product_id = ?",
          [id],
        );
        if (images.length > 0) {
          const imageQueries = images.map((img) => [
            id,
            img.image_url,
            img.is_primary || false,
            img.sort_order || 0,
          ]);
          await connection.query(
            "INSERT INTO product_images (product_id, image_url, is_primary, sort_order) VALUES ?",
            [imageQueries],
          );
        }
      }

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  },

  // A product with rental history is hidden instead, so that history survives.
  delete: async (id) => {
    try {
      const [result] = await pool.query("DELETE FROM products WHERE id = ?", [id]);
      return result.affectedRows > 0;
    } catch (error) {
      if (error.code !== "ER_ROW_IS_REFERENCED_2") throw error;
      await pool.query("UPDATE products SET is_active = 0, is_available = 0 WHERE id = ?", [id]);
      return true;
    }
  },
};

module.exports = Product;
