import mongoose from "mongoose";

/**
 * Customer feedback collection schema.
 * Deliberately excludes passwords, tokens, and financial account details.
 */
const feedbackSchema = new mongoose.Schema(
  {
    category: {
      type: String,
      enum: ["General", "Bug Report", "Feature Request", "AI Assistant", "Portfolio", "UI/UX"],
      default: "General"
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5
    },
    message: {
      type: String,
      required: true,
      trim: true,
      minlength: 5,
      maxlength: 1000
    },
    page: {
      type: String,
      trim: true,
      maxlength: 80,
      default: ""
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 120,
      default: ""
    },
    source: {
      type: String,
      enum: ["web", "mobile"],
      default: "web"
    },
    status: {
      type: String,
      enum: ["New", "Reviewed", "Resolved"],
      default: "New"
    },
    isDemo: {
      type: Boolean,
      default: false,
      index: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  {
    timestamps: true
  }
);

feedbackSchema.index({ createdAt: -1 });

const Feedback = mongoose.model("Feedback", feedbackSchema);

export default Feedback;
