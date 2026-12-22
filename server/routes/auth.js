import express from "express";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.js";
import { protect, requireDatabase } from "../middleware/authMiddleware.js";

const router = express.Router();

const formatUserPayload = (user) => ({
  id: user._id,
  name: user.name,
  email: user.email,
  phone: user.phone || "",
  role: user.role,
  status: user.status || "Active"
});

// USER REGISTRATION
router.post("/register", requireDatabase, async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "All fields are required."
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        message: "Password must contain at least 8 characters."
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });

    if (existingUser) {
      return res.status(409).json({
        message: "Email already registered."
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: phone ? String(phone).trim() : "",
      password: hashedPassword,
      role: "investor"
    });

    res.status(201).json({
      message: "Registration successful!",
      user: formatUserPayload(newUser)
    });
  } catch (error) {
    console.error("Registration Error:", error);
    res.status(500).json({
      message: "Registration failed."
    });
  }
});

// USER LOGIN
router.post("/login", requireDatabase, async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required."
      });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({
        message: "Server authentication secret is not configured."
      });
    }

    const user = await User.findOne({
      email: String(email).toLowerCase().trim()
    });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    if (user.status === "Inactive") {
      return res.status(403).json({
        message: "Your account has been deactivated. Contact an administrator."
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid email or password."
      });
    }

    const token = jwt.sign(
      {
        id: user._id,
        role: user.role
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "7d"
      }
    );

    res.json({
      message: "Login successful!",
      token,
      user: formatUserPayload(user)
    });
  } catch (error) {
    console.error("Login Error:", error);
    res.status(500).json({
      message: "Login failed."
    });
  }
});

// GET CURRENT AUTHENTICATED USER
router.get("/me", requireDatabase, protect, async (req, res) => {
  res.json({
    user: formatUserPayload(req.user),
    watchlist: req.user.watchlist || [],
    learningProgress: req.user.learningProgress || []
  });
});

// UPDATE PROFILE / PASSWORD
router.put("/me", requireDatabase, protect, async (req, res) => {
  try {
    const { name, phone, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    if (typeof name === "string" && name.trim()) {
      user.name = name.trim();
    }

    if (typeof phone === "string") {
      user.phone = phone.trim();
    }

    if (newPassword) {
      if (!currentPassword) {
        return res.status(400).json({
          message: "Current password is required to set a new password."
        });
      }
      if (String(newPassword).length < 8) {
        return res.status(400).json({
          message: "New password must contain at least 8 characters."
        });
      }
      const matches = await bcrypt.compare(currentPassword, user.password);
      if (!matches) {
        return res.status(401).json({
          message: "Current password is incorrect."
        });
      }
      user.password = await bcrypt.hash(newPassword, 10);
    }

    await user.save();

    res.json({
      message: "Profile updated successfully.",
      user: formatUserPayload(user)
    });
  } catch (error) {
    console.error("Profile Update Error:", error);
    res.status(500).json({ message: "Failed to update profile." });
  }
});

export default router;
