const express = require("express");
const router = express.Router();

const authMiddleware = require("../middleware/authMiddleware");
const roleMiddleware = require("../middleware/roleMiddleware");

const {
  getUsers,
  updateUser,
  deleteUser
} = require("../controllers/userController");

// Get users (any logged-in user)
router.get("/", authMiddleware, getUsers);

// Update user (any logged-in user)
router.put("/:id", authMiddleware, updateUser);

// Delete user (ADMIN ONLY)
router.delete("/:id",
  authMiddleware,
  roleMiddleware("admin"),
  deleteUser
);

module.exports = router;