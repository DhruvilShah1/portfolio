import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

export const connectToMongoDB = async () => {
  const uri = process.env.MONGO_URI;
z
  if (!uri) {
    throw new Error("MONGO_URI is not configured");
  }
  await mongoose.connect(uri);
  console.log("Connected to MongoDB.");
};