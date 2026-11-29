
import mongoose from "mongoose";

const connectDB = async () => {
  try {
    const mongoURI = process.env.MONGO_URI;

    // Check whether MongoDB URI exists
    if (!mongoURI) {
      throw new Error("MONGO_URI is missing in .env file");
    }

    // Debugging: Check URI format without exposing password
    console.log(
      "MongoDB URI first 15 characters:",
      JSON.stringify(mongoURI.substring(0, 15))
    );

    console.log(
      "MongoDB URI last 5 characters:",
      JSON.stringify(mongoURI.slice(-5))
    );

    // Validate MongoDB URI
    if (
      !mongoURI.startsWith("mongodb+srv://") &&
      !mongoURI.startsWith("mongodb://")
    ) {
      throw new Error("MONGO_URI has an incorrect format");
    }

    // Connect to MongoDB
    await mongoose.connect(mongoURI);

    console.log("MongoDB Connected Successfully!");
  } catch (error) {
    console.error("MongoDB Connection Failed:", error.message);
  }
};

export default connectDB;