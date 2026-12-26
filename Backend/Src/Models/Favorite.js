const pool = require("../../Config/db");

const Favorite = {
  add: async (userId, productId) => {
    const [result] = await pool.query(
      "INSERT IGNORE INTO favorites (user_id, product_id) VALUES (?, ?)",
      [userId, productId]
    );
    return result.affectedRows > 0;
  },

  remove: async (userId, productId) => {
    const [result] = await pool.query(
      "DELETE FROM favorites WHERE user_id = ? AND product_id = ?",
      [userId, productId]
    );
    return result.affectedRows > 0;
  },

  findByUserId: async (userId) => {
    const [rows] = await pool.query(
      `SELECT f.*, p.name, p.description, p.location, p.is_available,
       p.price_per_hour, p.price_per_day, p.price_per_week, p.price_per_month,
       (SELECT image_url FROM product_images WHERE product_id = p.id ORDER BY is_primary DESC, sort_order LIMIT 1) as main_image,
       (SELECT ROUND(AVG(r.rating), 1) FROM product_reviews r WHERE r.product_id = p.id) AS rating_avg,
       (SELECT COUNT(*) FROM product_reviews r WHERE r.product_id = p.id) AS rating_count
       FROM favorites f
       JOIN products p ON f.product_id = p.id
       WHERE f.user_id = ?`,
      [userId]
    );
    return rows.map((row) => ({
      ...row,
      rating_avg: row.rating_avg === null ? null : Number(row.rating_avg),
      rating_count: Number(row.rating_count),
    }));
  },

  isFavorite: async (userId, productId) => {
    const [rows] = await pool.query(
      "SELECT id FROM favorites WHERE user_id = ? AND product_id = ?",
      [userId, productId]
    );
    return rows.length > 0;
  }
};

module.exports = Favorite;
