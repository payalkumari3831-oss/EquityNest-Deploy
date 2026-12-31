import mongoose from "mongoose";

const sectionItemSchema = new mongoose.Schema(
  {
    title: { type: String, trim: true, default: "", maxlength: 160 },
    description: { type: String, trim: true, default: "", maxlength: 1200 },
    icon: { type: String, trim: true, default: "", maxlength: 60 },
    badge: { type: String, trim: true, default: "", maxlength: 60 },
    linkLabel: { type: String, trim: true, default: "", maxlength: 80 },
    linkUrl: { type: String, trim: true, default: "", maxlength: 300 }
  },
  { _id: false }
);

const pageSectionSchema = new mongoose.Schema(
  {
    id: { type: String, trim: true, required: true, maxlength: 80 },
    type: {
      type: String,
      enum: ["text", "cards", "stats", "split", "cta", "legal"],
      default: "text"
    },
    eyebrow: { type: String, trim: true, default: "", maxlength: 100 },
    heading: { type: String, trim: true, default: "", maxlength: 200 },
    body: { type: String, trim: true, default: "", maxlength: 20000 },
    imageUrl: { type: String, trim: true, default: "", maxlength: 500 },
    ctaLabel: { type: String, trim: true, default: "", maxlength: 80 },
    ctaUrl: { type: String, trim: true, default: "", maxlength: 300 },
    items: { type: [sectionItemSchema], default: [] },
    order: { type: Number, default: 0 },
    visible: { type: Boolean, default: true }
  },
  { _id: false }
);

const cmsPageSchema = new mongoose.Schema(
  {
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 80
    },
    title: { type: String, required: true, trim: true, maxlength: 160 },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true
    },
    seoTitle: { type: String, trim: true, default: "", maxlength: 120 },
    seoDescription: { type: String, trim: true, default: "", maxlength: 300 },
    ogImage: { type: String, trim: true, default: "", maxlength: 500 },
    hero: {
      eyebrow: { type: String, trim: true, default: "", maxlength: 100 },
      heading: { type: String, trim: true, default: "", maxlength: 200 },
      subheading: { type: String, trim: true, default: "", maxlength: 600 },
      primaryCtaLabel: { type: String, trim: true, default: "", maxlength: 80 },
      primaryCtaUrl: { type: String, trim: true, default: "", maxlength: 300 },
      secondaryCtaLabel: { type: String, trim: true, default: "", maxlength: 80 },
      secondaryCtaUrl: { type: String, trim: true, default: "", maxlength: 300 },
      imageUrl: { type: String, trim: true, default: "", maxlength: 500 }
    },
    sections: { type: [pageSectionSchema], default: [] },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { timestamps: true }
);

const CmsPage = mongoose.model("CmsPage", cmsPageSchema);

export default CmsPage;
