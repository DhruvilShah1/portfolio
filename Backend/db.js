import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

let client;

export async function connectToMongoDB() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error("MONGO_URI is not configured");
  }

  client = new MongoClient(uri);
  await client.connect();
  console.log("You successfully connected to MongoDB!");

  return client.db("visitorTracker");
}

export async function disconnectFromMongoDB() {
  if (client) {
    await client.close();
  }
}
