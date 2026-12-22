import mongoose from "mongoose";

const holdingSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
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
    assetClass: {
      type: String,
      enum: ["Equities", "Mutual Funds", "Gold", "Bonds", "Cash"],
      default: "Equities"
    },
    quantity: {
      type: Number,
      required: true,
      min: 0.0001
    },
    avgCost: {
      type: Number,
      required: true,
      min: 0.01
    },
    currentPrice: {
      type: Number,
      required: true,
      min: 0.01
    },
    dayChangePercent: {
      type: Number,
      default: 0
    }
  },
  { timestamps: true }
);

holdingSchema.index({ user: 1, symbol: 1 });

const Holding = mongoose.model("Holding", holdingSchema);

export default Holding;
