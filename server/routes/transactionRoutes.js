import express from "express";
import Holding from "../models/holding.js";
import Transaction from "../models/transaction.js";
import { protect, requireDatabase } from "../middleware/authMiddleware.js";

const router = express.Router();

const mapTx = (doc) => ({
  id: doc._id.toString(),
  symbol: doc.symbol,
  name: doc.name,
  type: doc.type,
  quantity: doc.quantity,
  price: doc.price,
  amount: doc.amount,
  date: doc.date,
  status: doc.status,
  isSample: false
});

// GET - User transactions
router.get("/", requireDatabase, protect, async (req, res) => {
  try {
    const items = await Transaction.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({
      transactions: items.map(mapTx)
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST - Record a BUY or SELL transaction and optionally sync holding
router.post("/", requireDatabase, protect, async (req, res) => {
  try {
    const {
      symbol,
      name,
      type,
      quantity,
      price,
      date,
      status,
      syncHolding = true,
      assetClass = "Equities",
      dayChangePercent = 0
    } = req.body;

    const normalizedType = String(type || "").toUpperCase();
    const qty = Number(quantity);
    const execPrice = Number(price);

    if (
      !symbol ||
      !name ||
      !["BUY", "SELL"].includes(normalizedType) ||
      !Number.isFinite(qty) ||
      qty <= 0 ||
      !Number.isFinite(execPrice) ||
      execPrice <= 0
    ) {
      return res.status(400).json({
        message: "Valid symbol, name, type (BUY/SELL), quantity, and price are required."
      });
    }

    const normalizedSymbol = String(symbol).trim().toUpperCase();

    if (syncHolding && normalizedType === "SELL") {
      const existingHolding = await Holding.findOne({
        user: req.user._id,
        symbol: normalizedSymbol
      });
      if (existingHolding && existingHolding.quantity < qty) {
        return res.status(400).json({
          message: `Insufficient ${normalizedSymbol} units in portfolio (held: ${existingHolding.quantity}).`
        });
      }
    }

    const formattedDate =
      date ||
      new Date().toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric"
      });

    const created = await Transaction.create({
      user: req.user._id,
      userName: req.user.name,
      symbol: normalizedSymbol,
      name: String(name).trim(),
      type: normalizedType,
      quantity: qty,
      price: execPrice,
      amount: Number((qty * execPrice).toFixed(2)),
      date: formattedDate,
      status: ["Completed", "Pending", "Failed"].includes(status) ? status : "Completed"
    });

    if (syncHolding && created.status === "Completed") {
      const existingHolding = await Holding.findOne({
        user: req.user._id,
        symbol: normalizedSymbol
      });

      if (normalizedType === "BUY") {
        if (existingHolding) {
          const newQty = existingHolding.quantity + qty;
          const weightedCost =
            (existingHolding.quantity * existingHolding.avgCost + qty * execPrice) / newQty;
          existingHolding.quantity = Number(newQty.toFixed(4));
          existingHolding.avgCost = Number(weightedCost.toFixed(2));
          existingHolding.currentPrice = execPrice;
          existingHolding.dayChangePercent = Number(dayChangePercent) || 0;
          await existingHolding.save();
        } else {
          await Holding.create({
            user: req.user._id,
            symbol: normalizedSymbol,
            name: String(name).trim(),
            assetClass,
            quantity: qty,
            avgCost: execPrice,
            currentPrice: execPrice,
            dayChangePercent: Number(dayChangePercent) || 0
          });
        }
      } else if (normalizedType === "SELL" && existingHolding) {
        const remaining = existingHolding.quantity - qty;
        if (remaining <= 0.0001) {
          await Holding.deleteOne({ _id: existingHolding._id });
        } else {
          existingHolding.quantity = Number(remaining.toFixed(4));
          existingHolding.currentPrice = execPrice;
          await existingHolding.save();
        }
      }
    }

    res.status(201).json({ transaction: mapTx(created) });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// DELETE - Delete a transaction owned by user
router.delete("/:id", requireDatabase, protect, async (req, res) => {
  try {
    const deleted = await Transaction.findOneAndDelete({
      _id: req.params.id,
      user: req.user._id
    });

    if (!deleted) {
      return res.status(404).json({ message: "Transaction not found." });
    }

    res.status(200).json({ message: "Transaction deleted." });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
