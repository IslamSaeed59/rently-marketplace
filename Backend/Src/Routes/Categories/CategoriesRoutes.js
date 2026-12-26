const express = require("express");
const router = express.Router();
const CategoriesController = require("../../Controllers/Categories/CategoriesController");
const authMiddleware = require("../../middleware/authMiddleware");
const { adminWrite } = authMiddleware;

// Public
router.get("/", CategoriesController.getAllCategories);
router.get("/:id", CategoriesController.getCategoryById);

// Admin
router.post("/", authMiddleware, adminWrite, CategoriesController.createCategory);
router.put("/:id", authMiddleware, adminWrite, CategoriesController.updateCategory);
router.delete("/:id", authMiddleware, adminWrite, CategoriesController.deleteCategory);

module.exports = router;
