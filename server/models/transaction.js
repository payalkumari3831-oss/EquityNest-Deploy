import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    userName: {
      type: String,
      trim: true,
      default: ""
    },
    symbol: {
      type: String,
      required: true,
      uppercase: true,
      trim: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    type: {
      type: String,
      enum: ["BUY", "SELL"],
      required: true
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.0001
    },
    price: {
      type: Number,
      required: true,
      min: 0.01
    },
    amount: {
      type: Number,
      required: true,
      min: 0.01
    },
    date: {
      type: String,
      required: true
    },
    status: {
      type: String,
      enum: ["Completed", "Pending", "Failed"],
      default: "Completed"
    }
  },
  { timestamps: true }
);

const Transaction = mongoose.model("Transaction", transactionSchema);

export default Transaction;
