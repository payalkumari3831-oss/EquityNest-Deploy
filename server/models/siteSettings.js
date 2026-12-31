import mongoose from "mongoose";

const linkSchema = new mongoose.Schema(
  {
    label: { type: String, required: true, trim: true, maxlength: 80 },
    url: { type: String, required: true, trim: true, maxlength: 300 },
    external: { type: Boolean, default: false }
  },
  { _id: false }
);

const siteSettingsSchema = new mongoose.Schema(
  {
    key: {
      type: String,
      required: true,
      unique: true,
      default: "global",
      enum: ["global"]
    },
    brandName: { type: String, trim: true, default: "INVESQORA", maxlength: 80 },
    tagline: { type: String, trim: true, default: "Invest Beyond the Ordinary.", maxlength: 160 },
    logoUrl: { type: String, trim: true, default: "", maxlength: 500 },
    faviconUrl: { type: String, trim: true, default: "", maxlength: 500 },
    supportEmail: { type: String, trim: true, lowercase: true, default: "", maxlength: 160 },
    phone: { type: String, trim: true, default: "", maxlength: 40 },
    address: { type: String, trim: true, default: "", maxlength: 300 },
    socialLinks: { type: [linkSchema], default: [] },
    navLinks: { type: [linkSchema], default: [] },
    footerLinks: { type: [linkSchema], default: [] },
    announcementBanner: {
      enabled: { type: Boolean, default: false },
      text: { type: String, trim: true, default: "", maxlength: 240 },
      linkUrl: { type: String, trim: true, default: "", maxlength: 300 }
    },
    defaultSeoTitle: {
      type: String,
      trim: true,
      default: "INVESQORA – Invest Beyond the Ordinary",
      maxlength: 120
    },
    defaultSeoDescription: {
      type: String,
      trim: true,
      default: "AI-Powered Investment Platform. Track. Analyze. Grow.",
      maxlength: 300
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { timestamps: true }
);

const SiteSettings = mongoose.model("SiteSettings", siteSettingsSchema);

export default SiteSettings;
