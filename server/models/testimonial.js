import mongoose from "mongoose";

const testimonialSchema = new mongoose.Schema(
  {
    authorName: { type: String, required: true, trim: true, maxlength: 120 },
    roleOrCompany: { type: String, trim: true, default: "", maxlength: 140 },
    quote: { type: String, required: true, trim: true, maxlength: 1500 },
    rating: { type: Number, min: 1, max: 5, default: 5 },
    avatarUrl: { type: String, trim: true, default: "", maxlength: 500 },
    avatarPublicId: { type: String, trim: true, default: "", maxlength: 200 },
    isVerified: { type: Boolean, default: false },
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

const Testimonial = mongoose.model("Testimonial", testimonialSchema);

export default Testimonial;
