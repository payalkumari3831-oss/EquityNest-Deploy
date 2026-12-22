import mongoose from "mongoose";

const stockSchema = new mongoose.Schema({

  name: {
    type: String,
    required: true,
    trim: true
  },

  symbol: {
    type: String,
    required: true,
    unique: true,
    uppercase: true,
    trim: true
  },

  price: {
    type: Number,
    required: true,
    min: 0.01
  },

  change: {
    type: String,
    default: "0%"
  },

  exchange: {
    type: String,
    default: "NSE"
  },

  sector: {
    type: String,
    trim: true,
    default: "Equity"
  },

  high52W: {
    type: Number,
    min: 0
  },

  low52W: {
    type: Number,
    min: 0
  }

}, {
  timestamps: true
});

const Stock = mongoose.model("Stock", stockSchema);

export default Stock;
