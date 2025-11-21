const express = require("express");
const router = express.Router();
const pool = require("../config/db");
const { auth, authorize } = require("../middleware/authMiddleware");
const bcrypt = require("bcrypt");

// Get all users (Admin only)
router.get("/", auth, authorize("admin"), async (req, res) => {
  try {
    const [users] = await pool.execute(
      "SELECT user_id, username, role, full_name, email FROM Users"
    );
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Create a new user (Admin only) - This is essentially the register route, but here it's explicitly for admin to create other users
router.post("/", async (req, res) => {
  const { username, password, role, full_name, email } = req.body;
  console.log('Received role:', role); // Debugging line
  if (!username || !password || !role) {
    return res
      .status(400)
      .json({ message: "Please enter all required fields" });
  }

  try {
    const [users] = await pool.execute(
      "SELECT * FROM Users WHERE username = ?",
      [username]
    );
    if (users.length > 0) {
      return res.status(400).json({ message: "User already exists" });
    }

    const salt = await bcrypt.genSalt(10);
    const password_hash = await bcrypt.hash(password, salt);

    const [result] = await pool.execute(
      "INSERT INTO Users (username, password_hash, role, full_name, email) VALUES (?, ?, ?, ?, ?)",
      [username, password_hash, role, full_name, email]
    );

    res
      .status(201)
      .json({ message: "User created successfully", userId: result.insertId });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Update user (Admin only)
router.put("/:id", auth, authorize("admin"), async (req, res) => {
  const { id } = req.params;
  const { username, role, full_name, email } = req.body;

  try {
    const [result] = await pool.execute(
      "UPDATE Users SET username = ?, role = ?, full_name = ?, email = ? WHERE user_id = ?",
      [username, role, full_name, email, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User updated successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

// Delete user (Admin only)
router.delete("/:id", auth, authorize("admin"), async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.execute("DELETE FROM Users WHERE user_id = ?", [
      id,
    ]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
