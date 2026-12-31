import mongoose from "mongoose";

const mediaAssetSchema = new mongoose.Schema(
  {
    publicId: { type: String, required: true, unique: true, trim: true, maxlength: 240 },
    secureUrl: { type: String, required: true, trim: true, maxlength: 600 },
    originalName: { type: String, trim: true, default: "", maxlength: 200 },
    mimeType: { type: String, trim: true, default: "", maxlength: 80 },
    bytes: { type: Number, default: 0 },
    width: { type: Number, default: 0 },
    height: { type: Number, default: 0 },
    folder: { type: String, trim: true, default: "invesqora/cms", maxlength: 120 },
    altText: { type: String, trim: true, default: "", maxlength: 200 },
    provider: { type: String, enum: ["cloudinary", "external"], default: "cloudinary" },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null
    }
  },
  { timestamps: true }
);

const MediaAsset = mongoose.model("MediaAsset", mediaAssetSchema);

export default MediaAsset;
