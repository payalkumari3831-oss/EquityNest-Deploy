import express from "express";
import mongoose from "mongoose";
import AnalyticsEvent from "../models/analyticsEvent.js";
import User from "../models/user.js";
import Holding from "../models/holding.js";
import Transaction from "../models/transaction.js";
import Feedback from "../models/feedback.js";
import { optionalAuth, protect, requireAdmin, requireDatabase } from "../middleware/authMiddleware.js";
import { createSimpleRateLimiter, getMonitoringSnapshot } from "../utils/monitoring.js";

const router = express.Router();

const eventRateLimit = createSimpleRateLimiter({ windowMs: 60 * 1000, max: 120 });

const ALLOWED_EVENTS = new Set([
  "page_view",
  "landing_cta_click",
  "sign_up",
  "login_success",
  "watchlist_add",
  "sip_calculated",
  "ai_prompt_sent",
  "transaction_added",
  "feedback_submitted",
  "client_error"
]);

const sanitizeShort = (value, maxLen = 120) =>
  String(value || "")
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]")
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, "[REDACTED_KEY]")
    .replace(/AQ\.[0-9A-Za-z._-]{10,}/g, "[REDACTED_KEY]")
    .trim()
    .slice(0, maxLen);

// POST /api/analytics/event - Record a single privacy-safe client event
router.post("/event", eventRateLimit, optionalAuth, async (req, res) => {
  try {
    if (mongoose.connection.readyState !== 1) {
      // Never block or fail client UX if analytics DB write is temporarily unavailable
      return res.status(202).json({ recorded: false, reason: "database_disconnected" });
    }

    const eventType = String(req.body?.eventType || "").trim();
    if (!ALLOWED_EVENTS.has(eventType)) {
      return res.status(400).json({ message: "Unsupported analytics eventType." });
    }

    const source = ["web", "mobile", "api"].includes(req.body?.source)
      ? req.body.source
      : "web";

    await AnalyticsEvent.create({
      eventType,
      page: sanitizeShort(req.body?.page, 80),
      sessionId: sanitizeShort(req.body?.sessionId, 64),
      source,
      label: sanitizeShort(req.body?.label, 120),
      errorMessage: eventType === "client_error" ? sanitizeShort(req.body?.errorMessage, 220) : "",
      isDemo: Boolean(req.body?.isDemo),
      user: req.user?._id || null
    });

    return res.status(201).json({ recorded: true });
  } catch (error) {
    return res.status(500).json({ message: "Unable to record analytics event." });
  }
});

// Helper: clamp requested window to valid integer days
const parseDays = (raw, fallback = 14) => {
  const n = Number.parseInt(String(raw || fallback), 10);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(1, Math.min(90, n));
};

const formatDateUTC = (dateObj) => dateObj.toISOString().slice(0, 10);

const buildDateRangeKeys = (days) => {
  const keys = [];
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  for (let i = days - 1; i >= 0; i -= 1) {
    const d = new Date(today);
    d.setUTCDate(today.getUTCDate() - i);
    keys.push(formatDateUTC(d));
  }
  return keys;
};

// GET /api/analytics/admin/acquisition?days=14 - Daily user acquisition from real User.createdAt
router.get("/admin/acquisition", requireDatabase, protect, requireAdmin, async (req, res) => {
  try {
    const days = parseDays(req.query.days, 14);
    const dateKeys = buildDateRangeKeys(days);
    const startDate = new Date(`${dateKeys[0]}T00:00:00.000Z`);

    const [grouped, totalUsers, newInWindow] = await Promise.all([
      User.aggregate([
        { $match: { createdAt: { $gte: startDate } } },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt", timezone: "UTC" } },
            count: { $sum: 1 }
          }
        },
        { $sort: { _id: 1 } }
      ]),
      User.countDocuments(),
      User.countDocuments({ createdAt: { $gte: startDate } })
    ]);

    const map = new Map(grouped.map((g) => [g._id, g.count]));
    const daily = dateKeys.map((date) => ({
      date,
      registrations: map.get(date) || 0
    }));

    return res.status(200).json({
      days,
      timezone: "UTC",
      dataSource: "mongodb.users.createdAt",
      totalUsers,
      newRegistrationsInWindow: newInWindow,
      daily
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET /api/analytics/admin/summary?days=14 - Real traffic, conversion funnel & feedback KPIs
router.get("/admin/summary", requireDatabase, protect, requireAdmin, async (req, res) => {
  try {
    const days = parseDays(req.query.days, 14);
    const dateKeys = buildDateRangeKeys(days);
    const startDate = new Date(`${dateKeys[0]}T00:00:00.000Z`);
    const prodEventMatch = { createdAt: { $gte: startDate }, isDemo: { $ne: true } };

    const [
      eventCountsAgg,
      topPagesAgg,
      uniqueSessionsArr,
      recentClientErrors,
      totalUsers,
      usersWithWatchlist,
      usersWithLearning,
      holdingUsersArr,
      txUsersArr,
      feedbackCount,
      newFeedbackCount,
      demoEventsExcluded
    ] = await Promise.all([
      AnalyticsEvent.aggregate([
        { $match: prodEventMatch },
        { $group: { _id: "$eventType", count: { $sum: 1 } } }
      ]),
      AnalyticsEvent.aggregate([
        { $match: { ...prodEventMatch, eventType: "page_view", page: { $ne: "" } } },
        { $group: { _id: "$page", views: { $sum: 1 } } },
        { $sort: { views: -1 } },
        { $limit: 8 }
      ]),
      AnalyticsEvent.distinct("sessionId", { ...prodEventMatch, sessionId: { $ne: "" } }),
      AnalyticsEvent.find({ ...prodEventMatch, eventType: "client_error" })
        .select("page errorMessage source createdAt")
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
      User.countDocuments(),
      User.countDocuments({ "watchlist.0": { $exists: true } }),
      User.countDocuments({ "learningProgress.0": { $exists: true } }),
      Holding.distinct("user"),
      Transaction.distinct("user"),
      Feedback.countDocuments({ isDemo: { $ne: true } }),
      Feedback.countDocuments({ isDemo: { $ne: true }, status: "New" }),
      AnalyticsEvent.countDocuments({ createdAt: { $gte: startDate }, isDemo: true })
    ]);

    const eventCounts = Object.fromEntries(eventCountsAgg.map((e) => [e._id, e.count]));
    const activePortfolioUsers = new Set([
      ...holdingUsersArr.map((id) => id.toString()),
      ...txUsersArr.map((id) => id.toString())
    ]).size;

    const pageViews = eventCounts.page_view || 0;
    const ctaClicks = eventCounts.landing_cta_click || 0;
    const signUpEvents = eventCounts.sign_up || 0;
    const uniqueSessions = uniqueSessionsArr.length;

    const conversionRatePercent =
      uniqueSessions > 0 ? Number(((signUpEvents / uniqueSessions) * 100).toFixed(2)) : 0;

    return res.status(200).json({
      days,
      dataSource: "mongodb (real production events; isDemo excluded)",
      demoEventsExcluded,
      traffic: {
        pageViews,
        uniqueSessions,
        topPages: topPagesAgg.map((p) => ({ page: p._id, views: p.views }))
      },
      events: eventCounts,
      conversionFunnel: {
        uniqueSessions,
        landingCtaClicks: ctaClicks,
        signUpEvents,
        registeredUsers: totalUsers,
        usersWithWatchlist,
        activePortfolioUsers,
        usersWithLearning,
        sessionToSignUpPercent: conversionRatePercent
      },
      feedback: {
        total: feedbackCount,
        newCount: newFeedbackCount
      },
      clientErrors: {
        count: eventCounts.client_error || 0,
        recent: recentClientErrors.map((e) => ({
          id: e._id.toString(),
          page: e.page || "unknown",
          message: e.errorMessage || "Client runtime error",
          source: e.source || "web",
          createdAt: e.createdAt
        }))
      }
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
});

// GET /api/analytics/admin/monitoring - Server uptime & error snapshot
router.get("/admin/monitoring", requireDatabase, protect, requireAdmin, async (req, res) => {
  const isDbConnected = mongoose.connection.readyState === 1;
  return res.status(200).json({
    database: isDbConnected ? "connected" : "disconnected",
    ...getMonitoringSnapshot()
  });
});

export default router;
