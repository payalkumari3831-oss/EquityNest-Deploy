import mongoose from "mongoose";

/**
 * Privacy-safe analytics event schema.
 * Stores non-PII behavioral, conversion, and client-error events only.
 * Never store passwords, emails, JWTs, IP addresses, or financial amounts.
 */
const analyticsEventSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      required: true,
      enum: [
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
      ],
      index: true
    },
    page: {
      type: String,
      trim: true,
      maxlength: 80,
      default: ""
    },
    sessionId: {
      type: String,
      trim: true,
      maxlength: 64,
      default: "",
      index: true
    },
    source: {
      type: String,
      enum: ["web", "mobile", "api"],
      default: "web"
    },
    label: {
      type: String,
      trim: true,
      maxlength: 120,
      default: ""
    },
    errorMessage: {
      type: String,
      trim: true,
      maxlength: 220,
      default: ""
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

analyticsEventSchema.index({ createdAt: -1, eventType: 1 });
analyticsEventSchema.index({ isDemo: 1, createdAt: -1 });

const AnalyticsEvent = mongoose.model("AnalyticsEvent", analyticsEventSchema);

export default AnalyticsEvent;
