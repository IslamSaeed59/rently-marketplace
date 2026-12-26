const express = require("express");
const router = express.Router();
const UserController = require("../Controllers/UserController");
const authMiddleware = require("../middleware/authMiddleware");
const { adminOnly, adminWrite } = authMiddleware;

router.use(authMiddleware);

router.get("/", adminOnly, UserController.getUsers);
router.get("/:id", UserController.getUserById); // self or admin
router.delete("/:id", adminWrite, UserController.deleteUser);

module.exports = router;
