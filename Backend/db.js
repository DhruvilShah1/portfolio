import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

let connectionPromise;

export const connectToMongoDB = async () => {
  const uri = process.env.MONGO_URI;

  if (!uri) {
    throw new Error("MONGO_URI is not configured");
  }

  if (mongoose.connection.readyState === 1) return;
  if (mongoose.connection.readyState === 0) connectionPromise = undefined;

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(uri, {
        dbName: "Visitor",
      })
      .then(() => {
        console.log("Connected to MongoDB.");
      })
      .catch((error) => {
        connectionPromise = undefined;
        throw error;
      });
  }

  await connectionPromise;
};