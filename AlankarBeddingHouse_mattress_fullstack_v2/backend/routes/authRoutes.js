import express from "express";
import User from "../models/User.js";

const router = express.Router();

// REGISTER (create new user)
router.post("/register", async (req, res) => {
  try {
    const { name, email, phone, password } = req.body;

    if (!phone || !password || !name)
      return res.status(400).json({ success: false, message: "All fields required" });

    // Check if phone already exists
    const exists = await User.findOne({ phone });
    if (exists)
      return res.status(400).json({ success: false, message: "Phone already registered" });

    // Create user
    const user = new User({ name, email, phone, password });
    await user.save();

    res.json({
      success: true,
      message: "Registered successfully. Please login.",
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ success: false, message: "Server error" });
  }
});


// LOGIN (phone + password or admin login)
router.post("/login", async (req, res) => {
  const { emailOrPhone, password } = req.body;

  // ---- ADMIN LOGIN ----
  const ADMIN_EMAIL = "admin@gmail.com";
  const ADMIN_PHONE = "9999999999";
  const ADMIN_PASS = "admin123";

  const isAdmin =
    (emailOrPhone === ADMIN_EMAIL || emailOrPhone === ADMIN_PHONE) &&
    password === ADMIN_PASS;

  if (isAdmin) {
    return res.json({
      success: true,
      token: "admin-token-123",
      role: "admin",
      user: { phone: ADMIN_PHONE },
    });
  }

  // ---- USER LOGIN (MongoDB) ----
  const user = await User.findOne({ phone: emailOrPhone });

  if (!user)
    return res.status(401).json({ success: false, message: "User not found" });

  if (user.password !== password)
    return res.status(401).json({ success: false, message: "Incorrect password" });

  return res.json({
    success: true,
    token: "user-token-123",
    role: "user",
    user: {
      name: user.name,
      phone: user.phone,
    },
  });
});

export default router;
