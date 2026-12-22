import mongoose from "mongoose";

const userSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true,
    trim: true
  },

  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },

  password: {
    type: String,
    required: true
  },

  role: {
    type: String,
    enum: ["investor", "admin"],
    default: "investor"
  },

  phone: {
    type: String,
    trim: true,
    default: ""
  },

  status: {
    type: String,
    enum: ["Active", "Inactive"],
    default: "Active"
  },

  watchlist: {
    type: [String],
    default: []
  },

  learningProgress: {
    type: [String],
    default: []
  }

}, {
  timestamps: true
});

const User = mongoose.model("User", userSchema);

export default User;