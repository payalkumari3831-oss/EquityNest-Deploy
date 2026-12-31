import path from "node:path";
import { fileURLToPath } from "node:url";
import dotenv from "dotenv";
import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import stockRoutes from "./routes/stockRoutes.js";
import portfolioRoutes from "./routes/portfolioRoutes.js";
import transactionRoutes from "./routes/transactionRoutes.js";
import learningRoutes from "./routes/learningRoutes.js";
import aiRoutes from "./routes/aiRoutes.js";
import adminRoutes from "./routes/adminRoutes.js";
import analyticsRoutes from "./routes/analyticsRoutes.js";
import feedbackRoutes from "./routes/feedbackRoutes.js";
import cmsPublicRoutes from "./routes/cmsPublicRoutes.js";
import cmsAdminRoutes from "./routes/cmsAdminRoutes.js";
import { monitoringMiddleware, recordServerError } from "./utils/monitoring.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables from server/.env
dotenv.config({ path: path.resolve(__dirname, ".env") });

const app = express();
app.set("trust proxy", 1); // Resolve client req.ip behind Render's reverse proxy
const PORT = process.env.PORT || 5000;

// Allowed frontend origins
const normalizeOrigin = (value) => String(value || "").trim().replace(/\/+$/, "");

const envOrigins = String(process.env.CLIENT_URL || "")
  .split(",")
  .map(normalizeOrigin)
  .filter((origin) => origin && origin !== "*");

const allowedOrigins = Array.from(
  new Set([
    ...envOrigins,
    "https://equitynestdeploy.vercel.app",
    "https://invesqora.cv",
    "https://www.invesqora.cv",
    "http://localhost:5173",
    "http://localhost:8081",
    "http://localhost:19006"
  ])
);

// CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header (such as native mobile apps) or local dev origins
      if (
        !origin ||
        allowedOrigins.includes(normalizeOrigin(origin)) ||
        /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?$/i.test(origin)
      ) {
        return callback(null, true);
      }

      const corsError = new Error("Not allowed by CORS");
      corsError.status = 403;
      return callback(corsError);
    },
    credentials: true
  })
);

// JSON middleware & lightweight request/error monitoring
app.use(express.json({ limit: "1mb" }));
app.use(monitoringMiddleware);

// Core API routes
app.use("/api/auth", authRoutes);
app.use("/api/stocks", stockRoutes);
app.use("/api/portfolio", portfolioRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/learning", learningRoutes);
app.use("/api/chat", aiRoutes);
app.use("/api/ai", aiRoutes);
app.use("/api/admin", adminRoutes);
app.use("/api/analytics", analyticsRoutes);
app.use("/api/feedback", feedbackRoutes);
app.use("/api/cms", cmsPublicRoutes);
app.use("/api/admin/cms", cmsAdminRoutes);

// Health-check endpoint (backward-compatible + uptime metadata)
app.get("/api/health", (req, res) => {
  const isConnected = mongoose.connection.readyState === 1;

  res.status(isConnected ? 200 : 503).json({
    status: isConnected ? "ok" : "error",
    database: isConnected ? "connected" : "disconnected",
    uptimeSeconds: Math.floor(process.uptime()),
    memoryMB: Math.round(process.memoryUsage().rss / 1024 / 1024),
    timestamp: new Date().toISOString()
  });
});

// 404 JSON fallback for unknown API routes
app.use("/api", (req, res) => {
  res.status(404).json({
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`
  });
});

// Global error handler returning clean JSON
app.use((err, req, res, next) => {
  recordServerError(err, req);
  console.error("Unhandled API Error:", err?.message || err);
  if (res.headersSent) return next(err);
  res.status(err?.status || 500).json({
    message: err?.message || "Internal server error."
  });
});

let reconnectTimer = null;

const scheduleReconnect = () => {
  if (reconnectTimer) return;
  reconnectTimer = setInterval(async () => {
    if (mongoose.connection.readyState === 1) {
      clearInterval(reconnectTimer);
      reconnectTimer = null;
      return;
    }
    try {
      await connectDB();
      clearInterval(reconnectTimer);
      reconnectTimer = null;
    } catch {
      // Keep retrying in background until Atlas becomes reachable
    }
  }, 15000);
};

// Start server immediately and connect to MongoDB with background retry
const startServer = async () => {
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`INVESQORA server running on port ${PORT}`);
    console.log(`Health API: http://localhost:${PORT}/api/health`);
  });

  try {
    await connectDB();
  } catch (error) {
    console.error("Initial MongoDB connection failed (server staying up, retrying in 15s):", error.message);
    scheduleReconnect();
  }
};

startServer();
