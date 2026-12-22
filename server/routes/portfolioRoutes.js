import express from "express";
import Holding from "../models/holding.js";
import User from "../models/user.js";
import { protect, requireDatabase } from "../middleware/authMiddleware.js";

const router = express.Router();

const mapHolding = (doc) => ({
  id: doc._id.toString(),
  symbol: doc.symbol,
  name: doc.name,
  assetClass: doc.assetClass,
  quantity: doc.quantity,
  avgCost: doc.avgCost,
  currentPrice: doc.currentPrice,
  dayChangePercent: doc.dayChangePercent || 0,
  isSample: false
});

// GET - User portfolio holdings & watchlist
router.get("/", requireDatabase, protect, async (req, res) => {
  try {
    const holdings = await Holding.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      holdings: holdings.map(mapHolding),
      watchlist: req.user.watchlist || []
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST - Add a holding (or merge into existing position of same symbol & assetClass)
router.post("/holdings", requireDatabase, protect, async (req, res) => {
  try {
    const { symbol, name, assetClass, quantity, avgCost, currentPrice, dayChangePercent } =
      req.body;

    const qty = Number(quantity);
    const cost = Number(avgCost);
    const cur = Number(currentPrice || avgCost);

    if (!symbol || !name || !Number.isFinite(qty) || qty <= 0 || !Number.isFinite(cost) || cost <= 0) {
      return res.status(400).json({
        message: "Symbol, security name, positive quantity, and average cost are required."
      });
    }

    const normalizedSymbol = String(symbol).trim().toUpperCase();
    const resolvedClass = assetClass || "Equities";

    const existing = await Holding.findOne({
      user: req.user._id,
      symbol: normalizedSymbol,
      assetClass: resolvedClass
    });

    if (existing) {
      const totalQty = existing.quantity + qty;
      const weightedAvg =
        (existing.quantity * existing.avgCost + qty * cost) / totalQty;
      existing.quantity = Number(totalQty.toFixed(4));
      existing.avgCost = Number(weightedAvg.toFixed(2));
      existing.currentPrice = Number.isFinite(cur) && cur > 0 ? cur : existing.currentPrice;
      if (Number.isFinite(Number(dayChangePercent))) {
        existing.dayChangePercent = Number(dayChangePercent);
      }
      await existing.save();
      return res.status(200).json({ holding: mapHolding(existing), merged: true });
    }

    const created = await Holding.create({
      user: req.user._id,
      symbol: normalizedSymbol,
      name: String(name).trim(),
      assetClass: resolvedClass,
      quantity: qty,
      avgCost: cost,
      currentPrice: Number.isFinite(cur) && cur > 0 ? cur : cost,
      dayChangePercent: Number.isFinite(Number(dayChangePercent)) ? Number(dayChangePercent) : 0
    });

    res.status(201).json({ holding: mapHolding(created), merged: false });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE - Remove holding owned by user
router.delete("/holdings/:id", requireDatabase, protect, async (req, res) => {
  try {
    const deleted = await Holding.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!deleted) {
      return res.status(404).json({ message: "Holding not found." });
    }

    res.status(200).json({ message: "Holding removed." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT - Toggle symbol in user watchlist
router.put("/watchlist", requireDatabase, protect, async (req, res) => {
  try {
    const symbol = String(req.body?.symbol || "").trim().toUpperCase();
    if (!symbol) {
      return res.status(400).json({ message: "Stock symbol is required." });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const current = Array.isArray(user.watchlist) ? user.watchlist : [];
    const exists = current.includes(symbol);
    user.watchlist = exists
      ? current.filter((s) => s !== symbol)
      : [symbol, ...current];

    await user.save();

    res.status(200).json({
      watchlist: user.watchlist,
      added: !exists
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
