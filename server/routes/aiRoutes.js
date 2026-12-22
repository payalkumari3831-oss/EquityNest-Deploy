import express from "express";
import mongoose from "mongoose";
import { GoogleGenAI } from "@google/genai";
import Holding from "../models/holding.js";
import Transaction from "../models/transaction.js";
import { optionalAuth } from "../middleware/authMiddleware.js";

const router = express.Router();

const DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite";

const getUserHoldingsForAI = async (req) => {
  const clientHoldings = Array.isArray(req.body?.holdings) ? req.body.holdings : [];
  if (req.user && mongoose.connection.readyState === 1) {
    const dbHoldings = await Holding.find({ user: req.user._id }).lean();
    if (dbHoldings.length > 0) {
      return {
        holdings: dbHoldings.map((h) => ({
          symbol: h.symbol,
          name: h.name,
          assetClass: h.assetClass,
          quantity: h.quantity,
          avgCost: h.avgCost,
          currentPrice: h.currentPrice,
          dayChangePercent: h.dayChangePercent || 0
        })),
        source: "mongodb"
      };
    }
  }
  return {
    holdings: clientHoldings,
    source: clientHoldings.length > 0 ? "preview_client" : "empty"
  };
};

const computePortfolioMetrics = (holdings) => {
  if (!Array.isArray(holdings) || holdings.length === 0) {
    return {
      positionCount: 0,
      totalValue: 0,
      totalInvested: 0,
      totalPnL: 0,
      totalPnLPercent: 0,
      diversificationScore: 0,
      riskLevel: "Unallocated",
      topHolding: null,
      assetMix: [],
      riskFactors: [
        "No active holdings recorded yet. Start with diversified index ETFs or blue-chip equities."
      ],
      recommendations: [
        "Use the SIP Calculator to plan monthly contributions aligned with a 5+ year horizon.",
        "Explore the Learning Journey Beginner track before placing your first equity order."
      ]
    };
  }

  let totalValue = 0;
  let totalInvested = 0;
  const byClass = {};
  const enriched = holdings.map((h) => {
    const qty = Number(h.quantity) || 0;
    const cur = Number(h.currentPrice) || Number(h.avgCost) || 0;
    const cost = Number(h.avgCost) || cur;
    const val = qty * cur;
    const inv = qty * cost;
    totalValue += val;
    totalInvested += inv;
    const cls = h.assetClass || "Equities";
    byClass[cls] = (byClass[cls] || 0) + val;
    return {
      symbol: h.symbol,
      name: h.name,
      assetClass: cls,
      value: val,
      invested: inv,
      pnlPct: inv > 0 ? ((val - inv) / inv) * 100 : 0
    };
  });

  enriched.sort((a, b) => b.value - a.value);

  const weights = enriched.map((e) => (totalValue > 0 ? e.value / totalValue : 0));
  const hhi = weights.reduce((sum, w) => sum + w * w, 0);
  const classCount = Object.keys(byClass).length;
  // Combine position spread (1 - HHI) and asset-class breadth into a 0-100 score
  const rawScore = (1 - hhi) * 75 + Math.min(classCount / 4, 1) * 25;
  const diversificationScore = Math.max(
    holdings.length === 1 ? 15 : 25,
    Math.min(98, Math.round(rawScore))
  );

  const top = enriched[0];
  const topWeightPct = totalValue > 0 ? (top.value / totalValue) * 100 : 0;
  const equityPct = totalValue > 0 ? ((byClass["Equities"] || 0) / totalValue) * 100 : 0;

  let riskLevel = "Moderate";
  if (topWeightPct > 45 || holdings.length <= 2 || equityPct > 85) {
    riskLevel = "Elevated";
  } else if (diversificationScore >= 72 && equityPct <= 65) {
    riskLevel = "Low";
  }

  const assetMix = Object.entries(byClass)
    .map(([label, amount]) => ({
      label,
      amount: Math.round(amount),
      percentage: totalValue > 0 ? Number(((amount / totalValue) * 100).toFixed(1)) : 0
    }))
    .sort((a, b) => b.amount - a.amount);

  const riskFactors = [];
  if (topWeightPct > 35) {
    riskFactors.push(
      `High single-position concentration: ${top.symbol} represents ${topWeightPct.toFixed(1)}% of your portfolio.`
    );
  }
  if (holdings.length < 4) {
    riskFactors.push(
      `Low position count (${holdings.length}): adding uncorrelated sectors or index funds reduces company-specific volatility.`
    );
  }
  if (equityPct > 80) {
    riskFactors.push(
      `Heavy equity tilt (${equityPct.toFixed(1)}%): short-term market drawdowns can swing total portfolio value sharply.`
    );
  }
  if (classCount === 1) {
    riskFactors.push(
      "Single asset-class exposure: pairing equities with Mutual Funds, Gold, or Bonds cushions volatility."
    );
  }
  if (riskFactors.length === 0) {
    riskFactors.push(
      "Balanced position sizing and multi-asset diversification keep idiosyncratic risk controlled."
    );
  }

  const recommendations = [];
  if (topWeightPct > 30) {
    recommendations.push(
      `Gradually direct new SIP inflows away from ${top.symbol} until its weight settles under 25%.`
    );
  }
  if ((byClass["Gold"] || 0) + (byClass["Bonds"] || 0) === 0) {
    recommendations.push(
      "Consider allocating 10–20% toward Sovereign Gold or short-duration Debt/Bonds for downside protection."
    );
  }
  if (equityPct > 0 && (byClass["Mutual Funds"] || 0) === 0) {
    recommendations.push(
      "Adding a broad Nifty 50 index ETF/mutual fund gives instant sector diversification."
    );
  }
  recommendations.push(
    "Review your holdings quarterly and rebalance when any asset class drifts more than 5% from your target."
  );

  const totalPnL = totalValue - totalInvested;
  const totalPnLPercent = totalInvested > 0 ? (totalPnL / totalInvested) * 100 : 0;

  return {
    positionCount: holdings.length,
    totalValue: Math.round(totalValue),
    totalInvested: Math.round(totalInvested),
    totalPnL: Math.round(totalPnL),
    totalPnLPercent: Number(totalPnLPercent.toFixed(2)),
    diversificationScore,
    riskLevel,
    topHolding: {
      symbol: top.symbol,
      name: top.name,
      weightPercent: Number(topWeightPct.toFixed(1))
    },
    assetMix,
    riskFactors,
    recommendations
  };
};

const callGemini = async (prompt, systemInstruction) => {
  const apiKey = process.env.GEMINI_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, reason: "GEMINI_API_KEY is not configured on the server." };
  }

  // Read lazily so .env overrides apply despite ESM import hoisting in server.js
  const model = process.env.GEMINI_MODEL?.trim() || DEFAULT_GEMINI_MODEL;

  try {
    const ai = new GoogleGenAI({ apiKey });
    const response = await ai.models.generateContent({
      model,
      contents: prompt,
      config: {
        systemInstruction
      }
    });

    const text = response?.text?.trim();
    if (!text) {
      return { ok: false, reason: "Gemini returned an empty response." };
    }
    return { ok: true, text };
  } catch (error) {
    const msg = error?.message || "Gemini request failed.";
    return { ok: false, reason: msg };
  }
};

// POST /api/chat - Conversational AI Assistant
router.post("/", optionalAuth, async (req, res) => {
  try {
    const message = String(req.body?.message || "").trim();
    const mode = String(req.body?.mode || "general");

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    const { holdings, source } = await getUserHoldingsForAI(req);
    const metrics = computePortfolioMetrics(holdings);

    let txCount = 0;
    if (req.user && mongoose.connection.readyState === 1) {
      txCount = await Transaction.countDocuments({ user: req.user._id });
    }

    const contextSummary =
      metrics.positionCount > 0
        ? `User portfolio (${source}): ${metrics.positionCount} positions, total value ₹${metrics.totalValue.toLocaleString("en-IN")}, total P&L ${metrics.totalPnLPercent}%, diversification score ${metrics.diversificationScore}/100 (${metrics.riskLevel} risk), top holding ${metrics.topHolding?.symbol} (${metrics.topHolding?.weightPercent}%), asset mix: ${metrics.assetMix.map((a) => `${a.label} ${a.percentage}%`).join(", ")}. Recorded transactions: ${txCount}.`
        : "User currently has 0 recorded holdings in their portfolio.";

    const modeGuidance =
      mode === "beginner"
        ? "Explain concepts in clear, jargon-free beginner-friendly terms with practical examples in INR."
        : "Provide concise, structured, risk-aware institutional fintech guidance in INR.";

    const systemInstruction = `You are EquityNest AI, an educational fintech portfolio & stock market assistant for Indian retail investors. ${modeGuidance} Never fabricate live stock prices or guarantee returns, and include a brief educational disclaimer when giving portfolio suggestions. Context: ${contextSummary}`;

    const gemini = await callGemini(message, systemInstruction);

    if (gemini.ok) {
      return res.status(200).json({
        reply: gemini.text,
        source: "gemini",
        portfolioSource: source
      });
    }

    // Transparent quantitative fallback when Gemini key is unavailable/invalid
    const lower = message.toLowerCase();
    let fallbackReply = "";

    if (lower.includes("risk") || lower.includes("allocat") || lower.includes("diversif")) {
      fallbackReply = `Portfolio Risk & Allocation Review (Local Quantitative Engine):\n\n• Portfolio Value: ₹${metrics.totalValue.toLocaleString("en-IN")} (${metrics.positionCount} positions)\n• Diversification Score: ${metrics.diversificationScore}/100 (${metrics.riskLevel} Risk)\n• Key Risk Factor: ${metrics.riskFactors[0]}\n• Actionable Next Step: ${metrics.recommendations[0]}`;
    } else if (lower.includes("sip") || lower.includes("compound")) {
      fallbackReply = `SIP Strategy Summary (Local Quantitative Engine):\n\n• Rupee-cost averaging via monthly SIPs smooths out market volatility over 5–15+ year horizons.\n• For example, ₹10,000/month at 12% p.a. grows to ~₹23.2L in 10 years and ~₹50.5L in 15 years.\n• Pair SIPs in broad index funds with your core equity holdings (${metrics.positionCount} tracked).`;
    } else if (lower.includes("beginner") || lower.includes("start") || lower.includes("metric")) {
      fallbackReply = `Beginner Equity Guide (Local Engine):\n\n1. Start with diversified index ETFs or large-cap leaders before concentrated stock bets.\n2. Evaluate 4 core fundamentals: Revenue growth consistency, ROE (>15%), Debt-to-Equity (<1.0), and P/E vs sector peers.\n3. Keep an emergency cash buffer before investing in equities.\n4. Track your progress in the Learning Journey module.`;
    } else {
      fallbackReply = `EquityNest Portfolio Advisory (Local Engine):\n\nRegarding "${message}":\n• Tracked Portfolio: ₹${metrics.totalValue.toLocaleString("en-IN")} across ${metrics.positionCount} positions (${metrics.riskLevel} risk, score ${metrics.diversificationScore}/100).\n• Key Observation: ${metrics.riskFactors[0]}\n• Guidance: ${metrics.recommendations[0]}`;
    }

    return res.status(200).json({
      reply: `${fallbackReply}\n\n[Note: Live Gemini AI unavailable — ${gemini.reason}]`,
      source: "fallback",
      isFallback: true,
      fallbackReason: gemini.reason
    });
  } catch (error) {
    console.error("AI Chat Error:", error);
    res.status(500).json({ error: "Unable to process AI request." });
  }
});

// POST /api/ai/risk-analysis - Portfolio Risk & Diversification Analysis
router.post("/risk-analysis", optionalAuth, async (req, res) => {
  try {
    const { holdings, source } = await getUserHoldingsForAI(req);
    const metrics = computePortfolioMetrics(holdings);

    const prompt = `Analyze this investor portfolio and write a concise 3-bullet risk assessment and 2-bullet rebalancing suggestion: Value ₹${metrics.totalValue}, P&L ${metrics.totalPnLPercent}%, Diversification Score ${metrics.diversificationScore}/100, Risk Level ${metrics.riskLevel}, Asset Mix ${JSON.stringify(metrics.assetMix)}, Top Holding ${JSON.stringify(metrics.topHolding)}.`;

    const gemini = await callGemini(
      prompt,
      "You are EquityNest Risk Engine. Be concise, quantitative, and educational. Do not invent prices."
    );

    res.status(200).json({
      metrics,
      portfolioSource: source,
      aiSummary: gemini.ok
        ? gemini.text
        : `${metrics.riskFactors.join(" ")} ${metrics.recommendations[0] || ""}`.trim(),
      aiSource: gemini.ok ? "gemini" : "quantitative-fallback",
      fallbackReason: gemini.ok ? undefined : gemini.reason
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST /api/ai/insights - Personalized Insights & Beginner Guidance
router.post("/insights", optionalAuth, async (req, res) => {
  try {
    const { holdings, source } = await getUserHoldingsForAI(req);
    const metrics = computePortfolioMetrics(holdings);

    const insights = [];
    if (metrics.positionCount === 0) {
      insights.push({
        title: "Build Your Core Foundation",
        category: "Beginner",
        detail:
          "Start by adding your existing holdings in Portfolio or exploring NSE equities in Markets to unlock live P&L and risk tracking."
      });
    } else {
      insights.push({
        title: `Diversification Rating: ${metrics.diversificationScore}/100`,
        category: "Risk",
        detail: metrics.riskFactors[0]
      });
      insights.push({
        title:
          metrics.totalPnL >= 0
            ? `Portfolio Up ${metrics.totalPnLPercent}%`
            : `Drawdown Watch (${metrics.totalPnLPercent}%)`,
        category: "Performance",
        detail:
          metrics.totalPnL >= 0
            ? "Consider reviewing winners that exceed 25% portfolio weight to lock in balanced allocation."
            : "Avoid panic selling quality holdings during short-term dips; review fundamentals and SIP cost averaging."
      });
    }

    insights.push({
      title: "Systematic SIP Discipline",
      category: "Wealth",
      detail:
        "Automating monthly contributions removes market-timing stress. Test 10Y vs 15Y compounding in the SIP Calculator."
    });

    const beginnerTopics = [
      {
        title: "How to Read P/E & ROE",
        summary:
          "Compare Price-to-Earnings against sector averages and look for consistent Return on Equity above 15% with manageable debt."
      },
      {
        title: "50-30-20 Capital Rule",
        summary:
          "Keep emergency savings liquid first, then allocate long-term capital systematically across index funds, quality equities, and debt/gold."
      },
      {
        title: "Avoiding Concentration Traps",
        summary:
          "Limiting any single stock to 15–25% of your total portfolio protects your wealth against company-specific shocks."
      }
    ];

    res.status(200).json({
      portfolioSource: source,
      metrics,
      insights,
      beginnerTopics
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
