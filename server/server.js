import dotenv from "dotenv";
dotenv.config();

import dns from "node:dns";
dns.setServers(["8.8.8.8", "8.8.4.4"]);

import express from "express";
import cors from "cors";
import { GoogleGenAI } from "@google/genai";

import connectDB from "./config/db.js";
import authRoutes from "./routes/auth.js";
import stockRoutes from "./routes/stockRoutes.js";

console.log(
  "Mongo URI loaded:",
  process.env.MONGO_URI?.startsWith("mongodb+srv://")
);

const app = express();

app.use(cors());
app.use(express.json());

// Connect MongoDB
connectDB();

// Authentication Routes
app.use("/api/auth", authRoutes);

// Stock Management Routes
app.use("/api/stocks", stockRoutes);

// Gemini Configuration
const apiKey = process.env.GEMINI_API_KEY;

if (!apiKey) {
  console.error("Gemini API key is missing. Check server/.env");
  process.exit(1);
}

const ai = new GoogleGenAI({ apiKey });

// Backend Health Check
app.get("/", (req, res) => {
  res.send("EquityNest AI Backend is running!");
});

// AI Chat API
app.post("/api/chat", async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== "string" || !message.trim()) {
      return res.status(400).json({
        error: "Please enter a valid message."
      });
    }

    const response = await ai.interactions.create({
      model: "gemini-3.8-flash",
      input: `You are EquityNest AI, an investment education assistant.

Explain financial concepts in simple language.
Help beginners understand stocks, mutual funds, SIPs and investing.
Never promise guaranteed returns.
Do not provide personalized financial advice.

User question: ${message}`
    });

    res.json({
      reply: response.output_text || "Please try again."
    });

  } catch (error) {
    console.error("Gemini API Error:", error.message);

    res.status(500).json({
      error: error.message
    });
  }
});

// Start Backend
const PORT = 5000;

app.listen(PORT, () => {
  console.log("Gemini API Key Loaded:", Boolean(apiKey));
  console.log(`EquityNest backend running on port ${PORT}`);
});