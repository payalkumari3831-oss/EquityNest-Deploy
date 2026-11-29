import express from "express";
import Stock from "../models/stock.js";

const router = express.Router();

// GET - Display all stocks
router.get("/", async (req, res) => {
  try {
    const stocks = await Stock.find().sort({ createdAt: -1 });
    res.status(200).json(stocks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST - Add a new stock
router.post("/", async (req, res) => {
  try {
    const { name, symbol, price, change, exchange } = req.body;

    const existingStock = await Stock.findOne({
      symbol: symbol.toUpperCase()
    });

    if (existingStock) {
      return res.status(400).json({
        message: "Stock symbol already exists"
      });
    }

    const newStock = new Stock({
      name,
      symbol,
      price,
      change,
      exchange
    });

    const savedStock = await newStock.save();

    res.status(201).json(savedStock);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// PUT - Update a stock
router.put("/:id", async (req, res) => {
  try {
    const updatedStock = await Stock.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!updatedStock) {
      return res.status(404).json({
        message: "Stock not found"
      });
    }

    res.status(200).json(updatedStock);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE - Remove a stock
router.delete("/:id", async (req, res) => {
  try {
    const deletedStock = await Stock.findByIdAndDelete(req.params.id);

    if (!deletedStock) {
      return res.status(404).json({
        message: "Stock not found"
      });
    }

    res.status(200).json({
      message: "Stock deleted successfully"
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;