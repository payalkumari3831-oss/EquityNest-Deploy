const MAX_RECENT_ERRORS = 25;
const STARTED_AT = Date.now();

const metrics = {
  totalRequests: 0,
  status2xx: 0,
  status4xx: 0,
  status5xx: 0,
  totalDurationMs: 0,
  recentErrors: []
};

const sanitizePath = (url = "") => String(url).split("?")[0].slice(0, 120);

const sanitizeMessage = (msg = "") =>
  String(msg)
    .replace(/Bearer\s+[A-Za-z0-9._-]+/gi, "Bearer [REDACTED]")
    .replace(/AIza[0-9A-Za-z_-]{10,}/g, "[REDACTED_KEY]")
    .replace(/AQ\.[0-9A-Za-z._-]{10,}/g, "[REDACTED_KEY]")
    .slice(0, 220);

export const monitoringMiddleware = (req, res, next) => {
  const start = Date.now();
  metrics.totalRequests += 1;

  res.on("finish", () => {
    const durationMs = Date.now() - start;
    metrics.totalDurationMs += durationMs;

    if (res.statusCode >= 500) {
      metrics.status5xx += 1;
    } else if (res.statusCode >= 400) {
      metrics.status4xx += 1;
    } else if (res.statusCode >= 200 && res.statusCode < 300) {
      metrics.status2xx += 1;
    }
  });

  next();
};

export const recordServerError = (err, req) => {
  const entry = {
    timestamp: new Date().toISOString(),
    method: req?.method || "UNKNOWN",
    path: sanitizePath(req?.originalUrl || ""),
    status: err?.status || 500,
    message: sanitizeMessage(err?.message || "Internal server error")
  };
  metrics.recentErrors.unshift(entry);
  if (metrics.recentErrors.length > MAX_RECENT_ERRORS) {
    metrics.recentErrors.pop();
  }
};

export const getMonitoringSnapshot = () => {
  const uptimeSeconds = Math.floor((Date.now() - STARTED_AT) / 1000);
  const avgResponseMs =
    metrics.totalRequests > 0
      ? Number((metrics.totalDurationMs / metrics.totalRequests).toFixed(1))
      : 0;
  const mem = process.memoryUsage();
  const errorRatePercent =
    metrics.totalRequests > 0
      ? Number(((metrics.status5xx / metrics.totalRequests) * 100).toFixed(2))
      : 0;

  return {
    startedAt: new Date(STARTED_AT).toISOString(),
    uptimeSeconds,
    memoryMB: {
      rss: Math.round(mem.rss / 1024 / 1024),
      heapUsed: Math.round(mem.heapUsed / 1024 / 1024)
    },
    requests: {
      total: metrics.totalRequests,
      status2xx: metrics.status2xx,
      status4xx: metrics.status4xx,
      status5xx: metrics.status5xx,
      avgResponseMs,
      errorRatePercent
    },
    recentErrors: metrics.recentErrors
  };
};

// Simple in-memory sliding-window rate limiter (zero dependencies).
// Keys are kept transient in memory and never persisted to MongoDB.
export const createSimpleRateLimiter = ({ windowMs = 60000, max = 60 } = {}) => {
  const buckets = new Map();

  return (req, res, next) => {
    const key = req.ip || req.socket?.remoteAddress || "client";
    const now = Date.now();
    const record = buckets.get(key);

    if (!record || now > record.resetAt) {
      buckets.set(key, { count: 1, resetAt: now + windowMs });
      if (buckets.size > 2000) {
        for (const [k, v] of buckets.entries()) {
          if (now > v.resetAt) buckets.delete(k);
        }
      }
      return next();
    }

    if (record.count >= max) {
      return res.status(429).json({ message: "Too many requests. Please try again shortly." });
    }

    record.count += 1;
    return next();
  };
};
