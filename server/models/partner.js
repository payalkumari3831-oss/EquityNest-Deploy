import mongoose from "mongoose";

const partnerSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 140 },
    logoUrl: { type: String, trim: true, default: "", maxlength: 500 },
    logoPublicId: { type: String, trim: true, default: "", maxlength: 200 },
    websiteUrl: { type: String, trim: true, default: "", maxlength: 300 },
    category: {
      type: String,
      trim: true,
      default: "Partner",
      maxlength: 80
    },
    description: { type: String, trim: true, default: "", maxlength: 500 },
    displayOrder: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["draft", "published"],
      default: "draft",
      index: true
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { timestamps: true }
);

const Partner = mongoose.model("Partner", partnerSchema);

export default Partner;
