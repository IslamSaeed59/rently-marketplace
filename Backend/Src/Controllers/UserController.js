const User = require("../Models/User");

const UserController = {
  getUsers: async (req, res) => {
    res.json(await User.findAll({ demoOnly: req.user.isDemoAdmin }));
  },

  getUserById: async (req, res) => {
    const id = Number(req.params.id);
    if (id !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ message: "Access denied" });
    }
    const user = await User.findById(id);
    if (!user || (req.user.isDemoAdmin && !user.is_demo)) {
      return res.status(404).json({ message: "User not found" });
    }
    res.json(user);
  },

  deleteUser: async (req, res) => {
    if (Number(req.params.id) === req.user.id) {
      return res.status(400).json({ message: "You cannot delete your own account." });
    }
    await User.delete(req.params.id);
    res.json({ message: "User and all related records deleted successfully" });
  },
};

module.exports = UserController;
