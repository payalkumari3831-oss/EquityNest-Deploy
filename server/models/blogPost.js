import mongoose from "mongoose";

const blogPostSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      maxlength: 140
    },
    excerpt: { type: String, trim: true, default: "", maxlength: 400 },
    contentMarkdown: { type: String, required: true, default: "", maxlength: 50000 },
    coverImageUrl: { type: String, trim: true, default: "", maxlength: 500 },
    coverImagePublicId: { type: String, trim: true, default: "", maxlength: 200 },
    category: { type: String, trim: true, default: "Insights", maxlength: 60, index: true },
    tags: { type: [String], default: [] },
    authorName: { type: String, trim: true, default: "INVESQORA Team", maxlength: 100 },
    readTimeMinutes: { type: Number, default: 3, min: 1, max: 120 },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true
    },
    publishedAt: { type: Date, default: null },
    seoTitle: { type: String, trim: true, default: "", maxlength: 120 },
    seoDescription: { type: String, trim: true, default: "", maxlength: 300 },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { timestamps: true }
);

const BlogPost = mongoose.model("BlogPost", blogPostSchema);

export default BlogPost;
