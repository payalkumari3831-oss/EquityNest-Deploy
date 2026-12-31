import mongoose from "mongoose";

const jobOpeningSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 160 },
    department: { type: String, trim: true, default: "General", maxlength: 80, index: true },
    location: { type: String, trim: true, default: "Remote / India", maxlength: 120 },
    employmentType: {
      type: String,
      enum: ["Full-time", "Part-time", "Internship", "Contract"],
      default: "Full-time"
    },
    experienceLevel: { type: String, trim: true, default: "", maxlength: 80 },
    summary: { type: String, trim: true, default: "", maxlength: 2000 },
    responsibilities: { type: [String], default: [] },
    requirements: { type: [String], default: [] },
    applyEmail: { type: String, trim: true, lowercase: true, default: "", maxlength: 160 },
    applyUrl: { type: String, trim: true, default: "", maxlength: 300 },
    status: {
      type: String,
      enum: ["draft", "open", "closed"],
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

const JobOpening = mongoose.model("JobOpening", jobOpeningSchema);

export default JobOpening;
