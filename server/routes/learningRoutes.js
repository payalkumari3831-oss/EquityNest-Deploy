import express from "express";
import User from "../models/user.js";
import { protect, requireDatabase } from "../middleware/authMiddleware.js";

const router = express.Router();

// GET - User completed lessons
router.get("/", requireDatabase, protect, async (req, res) => {
  res.status(200).json({
    completedLessons: req.user.learningProgress || []
  });
});

// PUT - Toggle completion status for a lessonId (e.g. "Beginner-0")
router.put("/toggle", requireDatabase, protect, async (req, res) => {
  try {
    const lessonId = String(req.body?.lessonId || "").trim();
    if (!lessonId) {
      return res.status(400).json({ message: "lessonId is required." });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    const current = Array.isArray(user.learningProgress) ? user.learningProgress : [];
    const exists = current.includes(lessonId);
    user.learningProgress = exists
      ? current.filter((id) => id !== lessonId)
      : [...current, lessonId];

    await user.save();

    res.status(200).json({
      completedLessons: user.learningProgress,
      completed: !exists
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
