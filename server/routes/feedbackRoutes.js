import express from "express";
import Feedback from "../models/feedback.js";
import { optionalAuth, protect, requireAdmin, requireDatabase } from "../middleware/authMiddleware.js";
import { createSimpleRateLimiter } from "../utils/monitoring.js";

const router = express.Router();

const feedbackRateLimit = createSimpleRateLimiter({ windowMs: 10 * 60 * 1000, max: 15 });

const ALLOWED_CATEGORIES = [
  "General",
  "Bug Report",
  "Feature Request",
  "AI Assistant",
  "Portfolio",
  "UI/UX"
];

// POST /api/feedback - Submit customer feedback safely
router.post("/", feedbackRateLimit, requireDatabase, optionalAuth, async (req, res) => {
  try {
    const rating = Number(req.body?.rating);
    const message = String(req.body?.message || "").trim();
    const category = ALLOWED_CATEGORIES.includes(req.body?.category)
      ? req.body.category
      : "General";
    const source = req.body?.source === "mobile" ? "mobile" : "web";
    const page = String(req.body?.page || "").trim().slice(0, 80);
    const rawEmail = String(req.body?.contactEmail || "").trim().toLowerCase().slice(0, 120);
    const contactEmail = rawEmail && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail) ? rawEmail : "";

    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ message: "Rating must be a whole number between 1 and 5." });
    }

    if (message.length < 5 || message.length > 1000) {
      return res.status(400).json({ message: "Feedback message must be between 5 and 1,000 characters." });
    }

    const created = await Feedback.create({
      category,
      rating,
      message,
      page,
      contactEmail,
      source,
      isDemo: Boolean(req.body?.isDemo),
      user: req.user?._id || null
    });

    return res.status(201).json({
      message: "Thank you for your feedback!",
      feedback: {
        id: created._id.toString(),
        category: created.category,
        rating: created.rating,
        status: created.status,
        createdAt: created.createdAt
      }
    });
  } catch (error) {
    return res.status(500).json({ message: "Unable to save feedback right now." });
  }
});

// GET /api/feedback/admin - List customer feedback (Admin only)
router.get("/admin", requireDatabase, protect, requireAdmin, async (req, res) => {
  try {
    const includeDemo = req.query.includeDemo === "true";
    const filter = includeDemo ? {} : { isDemo: { $ne: true } };

    const items = await Feedback.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 })
      .limit(100)
      .lean();

    const avgRating =
      items.length > 0
        ? Number((items.reduce((sum, f) => sum + (f.rating || 0), 0) / items.length).toFixed(2))
        : 0;

    return res.status(200).json({
      total: items.length,
      avgRating,
      feedback: items.map((f) => ({
        id: f._id.toString(),
        category: f.category,
        rating: f.rating,
        message: f.message,
        page: f.page || "",
        source: f.source,
        status: f.status,
        contactEmail: f.contactEmail || f.user?.email || "",
        userName: f.user?.name || "Visitor",
        isDemo: Boolean(f.isDemo),
        createdAt: f.createdAt
      }))
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// PATCH /api/feedback/admin/:id - Update feedback review status (Admin only)
router.patch("/admin/:id", requireDatabase, protect, requireAdmin, async (req, res) => {
  try {
    const status = req.body?.status;
    if (!["New", "Reviewed", "Resolved"].includes(status)) {
      return res.status(400).json({ message: "Status must be New, Reviewed, or Resolved." });
    }

    const updated = await Feedback.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Feedback entry not found." });
    }

    return res.status(200).json({
      feedback: {
        id: updated._id.toString(),
        status: updated.status
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

export default router;
