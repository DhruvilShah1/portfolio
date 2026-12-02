import express from "express";
import cors from "cors";
import { connectToMongoDB } from "./db.js";
import UserData from "./models/user_data.js";

const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://portfolio-five-lilac-0e55p50e8p.vercel.app",
    ],
  })
);

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Tracker is running");
});

// GET VISITORS
app.get("/visitors", async (req, res) => {
  try {
    const visitors = await UserData.find({})
      .sort({ createdAt: -1 })
      .limit(500);

    res.json({
      success: true,
      count: visitors.length,
      visitors,
    });
  } catch (error) {
    console.error("Fetch visitors error:", error.message);

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

// TRACK VISITOR
app.post("/track", async (req, res) => {
  try {
    const headers = req.headers;

    const ip =
      headers["x-vercel-forwarded-for"]?.split(",")[0]?.trim() ||
      headers["x-real-ip"]?.trim() ||
      headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req.socket.remoteAddress;

    const rawCity = headers["x-vercel-ip-city"] || null;

    let city = rawCity;

    if (rawCity) {
      try {
        city = decodeURIComponent(rawCity.replace(/\+/g, " "));
      } catch {
        city = rawCity;
      }
    }

    const visitor = {
      ip,
      city,
      region: headers["x-vercel-ip-country-region"] || null,
      country: headers["x-vercel-ip-country"] || null,
      latitude: headers["x-vercel-ip-latitude"] || null,
      longitude: headers["x-vercel-ip-longitude"] || null,
      page: req.body.page,
      userAgent: headers["user-agent"],
      time: new Date(),
      vercelCountry: headers["x-vercel-ip-country"] || null,
      vercelRegion: headers["x-vercel-ip-country-region"] || null,
    };

    const savedVisitor = await UserData.create(visitor);

    console.log("Visitor saved:", savedVisitor);

    res.json({
      success: true,
      visitor: savedVisitor,
    });
 } catch (error) {
  console.error("Tracking error:", error.message);

  console.dir(
    error.errInfo?.details || error,
    { depth: null }
  );

  return res.status(500).json({
    success: false,
    message: "Failed to track visitor",
    details: error.errInfo?.details || null,
  });
}
});

async function startServer() {
  try {
    await connectToMongoDB();

    app.listen(5000, () => {
      console.log("Tracker running on port 5000");
    });
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error.message);
    process.exit(1);
  }
}

startServer();