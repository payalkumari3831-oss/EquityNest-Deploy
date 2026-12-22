import express from "express";
import Stock from "../models/stock.js";
import { protect, requireAdmin, requireDatabase } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET - Display all stocks
router.get("/", requireDatabase, async (req, res) => {
  try {
    const stocks = await Stock.find().sort({ createdAt: -1 });
    res.status(200).json(stocks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST - Add a new stock (Admin only)
router.post("/", requireDatabase, protect, requireAdmin, async (req, res) => {
  try {
    const { name, symbol, price, change, exchange, sector, high52W, low52W } = req.body;

    if (!name || !symbol || !Number.isFinite(Number(price)) || Number(price) <= 0) {
      return res.status(400).json({
        message: "Valid company name, stock symbol, and positive price are required."
      });
    }

    const normalizedSymbol = String(symbol).trim().toUpperCase();
    const existingStock = await Stock.findOne({ symbol: normalizedSymbol });

    if (existingStock) {
      return res.status(409).json({
        message: "Stock symbol already exists."
      });
    }

    const newStock = new Stock({
      name: String(name).trim(),
      symbol: normalizedSymbol,
      price: Number(price),
      change: change ? String(change).trim() : "0%",
      exchange: exchange ? String(exchange).trim().toUpperCase() : "NSE",
      sector: sector ? String(sector).trim() : "Equity",
      ...(Number.isFinite(Number(high52W)) && Number(high52W) > 0
        ? { high52W: Number(high52W) }
        : {}),
      ...(Number.isFinite(Number(low52W)) && Number(low52W) > 0
        ? { low52W: Number(low52W) }
        : {})
    });

    const savedStock = await newStock.save();
    res.status(201).json(savedStock);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT - Update a stock (Admin only)
router.put("/:id", requireDatabase, protect, requireAdmin, async (req, res) => {
  try {
    const { name, symbol, price, change, exchange, sector, high52W, low52W } = req.body;
    const updates = {};

    if (typeof name === "string" && name.trim()) updates.name = name.trim();
    if (typeof symbol === "string" && symbol.trim()) {
      updates.symbol = symbol.trim().toUpperCase();
    }
    if (price !== undefined) {
      const numericPrice = Number(price);
      if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
        return res.status(400).json({ message: "Stock price must be positive." });
      }
      updates.price = numericPrice;
    }
    if (typeof change === "string") updates.change = change.trim() || "0%";
    if (typeof exchange === "string" && exchange.trim()) {
      updates.exchange = exchange.trim().toUpperCase();
    }
    if (typeof sector === "string" && sector.trim()) updates.sector = sector.trim();
    if (high52W !== undefined && high52W !== "") updates.high52W = Number(high52W);
    if (low52W !== undefined && low52W !== "") updates.low52W = Number(low52W);

    const updatedStock = await Stock.findByIdAndUpdate(
      req.params.id,
      updates,
      { new: true, runValidators: true }
    );

    if (!updatedStock) {
      return res.status(404).json({
        message: "Stock not found."
      });
    }

    res.status(200).json(updatedStock);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE - Remove a stock (Admin only)
router.delete("/:id", requireDatabase, protect, requireAdmin, async (req, res) => {
  try {
    const deletedStock = await Stock.findByIdAndDelete(req.params.id);

    if (!deletedStock) {
      return res.status(404).json({
        message: "Stock not found."
      });
    }

    res.status(200).json({
      message: "Stock deleted successfully."
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
