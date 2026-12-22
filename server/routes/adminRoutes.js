import express from "express";
import bcrypt from "bcryptjs";
import User from "../models/user.js";
import Stock from "../models/stock.js";
import Holding from "../models/holding.js";
import Transaction from "../models/transaction.js";
import { protect, requireAdmin, requireDatabase } from "../middleware/authMiddleware.js";

const router = express.Router();

router.use(requireDatabase, protect, requireAdmin);

const formatAdminUser = (u) => ({
  id: u._id.toString(),
  name: u.name,
  email: u.email,
  phone: u.phone || "",
  role: u.role,
  status: u.status || "Active",
  createdAt: u.createdAt
});

// GET /api/admin/stats - Platform-wide statistics
router.get("/stats", async (req, res) => {
  try {
    const [
      totalUsers,
      activeUsers,
      inactiveUsers,
      adminUsers,
      totalStocks,
      transactions,
      recentUsers,
      recentTransactions
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ status: { $ne: "Inactive" } }),
      User.countDocuments({ status: "Inactive" }),
      User.countDocuments({ role: "admin" }),
      Stock.countDocuments(),
      Transaction.find().select("type amount status").lean(),
      User.find().select("name email role status createdAt").sort({ createdAt: -1 }).limit(5).lean(),
      Transaction.find().sort({ createdAt: -1 }).limit(5).lean()
    ]);

    const totalTransactions = transactions.length;
    const completedTransactions = transactions.filter((t) => t.status === "Completed").length;
    const pendingTransactions = transactions.filter((t) => t.status === "Pending").length;
    const failedTransactions = transactions.filter((t) => t.status === "Failed").length;
    const buyOrders = transactions.filter((t) => t.type === "BUY").length;
    const sellOrders = transactions.filter((t) => t.type === "SELL").length;
    const totalVolume = transactions
      .filter((t) => t.status === "Completed")
      .reduce((sum, t) => sum + (Number(t.amount) || 0), 0);

    res.status(200).json({
      totalUsers,
      activeUsers,
      inactiveUsers,
      adminUsers,
      totalStocks,
      totalTransactions,
      completedTransactions,
      pendingTransactions,
      failedTransactions,
      buyOrders,
      sellOrders,
      totalVolume: Math.round(totalVolume),
      recentUsers: recentUsers.map(formatAdminUser),
      recentTransactions: recentTransactions.map((t) => ({
        id: t._id.toString(),
        userName: t.userName || "Investor",
        symbol: t.symbol,
        name: t.name,
        type: t.type,
        quantity: t.quantity,
        price: t.price,
        amount: t.amount,
        date: t.date,
        status: t.status
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/admin/users - List all users
router.get("/users", async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 }).lean();
    res.status(200).json({
      users: users.map(formatAdminUser)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/admin/users - Create user
router.post("/users", async (req, res) => {
  try {
    const { name, email, phone, password, role, status } = req.body;
    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required." });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "Email is already registered." });
    }

    if (typeof password !== "string" || !password.trim() || password.length < 8) {
      return res.status(400).json({ message: "Password is required and must contain at least 8 characters." });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    const created = await User.create({
      name: String(name).trim(),
      email: normalizedEmail,
      phone: phone ? String(phone).trim() : "",
      password: hashedPassword,
      role: role === "admin" ? "admin" : "investor",
      status: status === "Inactive" ? "Inactive" : "Active"
    });

    res.status(201).json({ user: formatAdminUser(created) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT /api/admin/users/:id - Update user details, role, or status
router.put("/users/:id", async (req, res) => {
  try {
    const { name, email, phone, role, status } = req.body;
    const target = await User.findById(req.params.id);
    if (!target) {
      return res.status(404).json({ message: "User not found." });
    }

    const isSelf = target._id.toString() === req.user._id.toString();
    if (isSelf && status === "Inactive") {
      return res.status(400).json({ message: "You cannot deactivate your own admin account." });
    }
    if (isSelf && role && role !== "admin") {
      return res.status(400).json({ message: "You cannot remove your own admin role." });
    }

    if (typeof name === "string" && name.trim()) target.name = name.trim();
    if (typeof email === "string" && email.trim()) {
      const normalized = email.trim().toLowerCase();
      const dup = await User.findOne({ email: normalized, _id: { $ne: target._id } });
      if (dup) {
        return res.status(409).json({ message: "Another user already uses this email." });
      }
      target.email = normalized;
    }
    if (typeof phone === "string") target.phone = phone.trim();
    if (role === "admin" || role === "investor") target.role = role;
    if (status === "Active" || status === "Inactive") target.status = status;

    await target.save();
    res.status(200).json({ user: formatAdminUser(target) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE /api/admin/users/:id - Delete user and their records
router.delete("/users/:id", async (req, res) => {
  try {
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: "You cannot delete your own admin account." });
    }

    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "User not found." });
    }

    await Promise.all([
      Holding.deleteMany({ user: req.params.id }),
      Transaction.deleteMany({ user: req.params.id })
    ]);

    res.status(200).json({ message: "User deleted successfully." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// GET /api/admin/transactions - List all platform transactions
router.get("/transactions", async (req, res) => {
  try {
    const items = await Transaction.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      transactions: items.map((t) => ({
        id: t._id.toString(),
        userId: t.user?._id?.toString() || "",
        userName: t.user?.name || t.userName || "Investor",
        userEmail: t.user?.email || "",
        symbol: t.symbol,
        name: t.name,
        type: t.type,
        quantity: t.quantity,
        price: t.price,
        amount: t.amount,
        date: t.date,
        status: t.status,
        createdAt: t.createdAt
      }))
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PATCH /api/admin/transactions/:id - Update transaction status
router.patch("/transactions/:id", async (req, res) => {
  try {
    const nextStatus = req.body?.status;
    if (!["Completed", "Pending", "Failed"].includes(nextStatus)) {
      return res.status(400).json({ message: "Invalid transaction status." });
    }

    const updated = await Transaction.findByIdAndUpdate(
      req.params.id,
      { status: nextStatus },
      { new: true }
    ).populate("user", "name email");

    if (!updated) {
      return res.status(404).json({ message: "Transaction not found." });
    }

    res.status(200).json({
      transaction: {
        id: updated._id.toString(),
        userId: updated.user?._id?.toString() || "",
        userName: updated.user?.name || updated.userName || "Investor",
        userEmail: updated.user?.email || "",
        symbol: updated.symbol,
        name: updated.name,
        type: updated.type,
        quantity: updated.quantity,
        price: updated.price,
        amount: updated.amount,
        date: updated.date,
        status: updated.status,
        createdAt: updated.createdAt
      }
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
