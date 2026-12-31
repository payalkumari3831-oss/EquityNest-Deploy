import mongoose from "mongoose";

const contactInquirySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 120 },
    email: { type: String, required: true, trim: true, lowercase: true, maxlength: 160 },
    phone: { type: String, trim: true, default: "", maxlength: 40 },
    subject: { type: String, trim: true, default: "General Inquiry", maxlength: 180 },
    message: { type: String, required: true, trim: true, maxlength: 3000 },
    status: {
      type: String,
      enum: ["New", "In Progress", "Resolved"],
      default: "New",
      index: true
    },
    adminNotes: { type: String, trim: true, default: "", maxlength: 2000 },
    source: { type: String, enum: ["web", "mobile"], default: "web" },
    ipHash: { type: String, default: "" }
  },
  { timestamps: true }
);

const ContactInquiry = mongoose.model("ContactInquiry", contactInquirySchema);

export default ContactInquiry;
