import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import User from "../models/user.js";

/**
 * Ensures MongoDB is connected before executing database-backed handlers.
 */
export const requireDatabase = (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "Database is currently disconnected. Please verify MongoDB Atlas access."
    });
  }
  next();
};

/**
 * Verifies the Bearer JWT and attaches the authenticated user (without password) to req.user.
 */
export const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Authentication token required." });
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return res.status(401).json({ message: "Authentication token required." });
    }

    if (!process.env.JWT_SECRET) {
      return res.status(500).json({ message: "Server JWT configuration missing." });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select("-password");

    if (!user) {
      return res.status(401).json({ message: "Session invalid or user no longer exists." });
    }

    if (user.status === "Inactive") {
      return res.status(403).json({
        message: "Account is deactivated. Please contact an administrator."
      });
    }

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({ message: "Session expired. Please sign in again." });
    }
    return res.status(401).json({ message: "Invalid authentication token." });
  }
};

/**
 * Attaches req.user if a valid Bearer token is provided; otherwise continues anonymously.
 */
export const optionalAuth = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";
    if (!authHeader.startsWith("Bearer ") || !process.env.JWT_SECRET) {
      return next();
    }

    const token = authHeader.slice(7).trim();
    if (!token) return next();

    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    if (mongoose.connection.readyState === 1) {
      const user = await User.findById(decoded.id).select("-password");
      if (user && user.status !== "Inactive") {
        req.user = user;
      }
    }
  } catch {
    // Ignore invalid optional tokens on public endpoints
  }
  next();
};

/**
 * Restricts access to authenticated admin users.
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({
      message: "Administrator privileges required."
    });
  }
  next();
};
