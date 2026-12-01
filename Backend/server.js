import express from "express";
import cors from "cors";
import { connectToMongoDB } from "./db.js";
import UserData from "./models/user_data.js";

const app = express();
let userData;

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://portfolio-five-lilac-0e55p50e8p.vercel.app"
  ]
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.send("Tracker is running");
});

app.post("/track", async (req, res) => {
  try {
    const ip =
      req.headers["x-vercel-forwarded-for"]?.split(",")[0]?.trim() ||
      req.headers["x-real-ip"]?.trim() ||
      req.headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
      req.socket.remoteAddress;

    const userAgent = req.headers["user-agent"];
    const page = req.body.page;
    const city = req.headers["x-vercel-ip-city"];
    let decodedCity = city || null;
    if (city) {
      try {
        decodedCity = decodeURIComponent(city.replace(/\+/g, "%20"));
      } catch {
        decodedCity = city;
      }
    }

    const visitor = {
      ip,
      city: decodedCity,
      region: req.headers["x-vercel-ip-country-region"] || null,
      country: req.headers["x-vercel-ip-country"] || null,
      isp: null,
      latitude: req.headers["x-vercel-ip-latitude"] || null,
      longitude: req.headers["x-vercel-ip-longitude"] || null,
      page,
      userAgent,
      time: new Date().toISOString(),

      vercelCountry: req.headers["x-vercel-ip-country"] || null,
      vercelRegion: req.headers["x-vercel-ip-country-region"] || null
    };

    console.log("Visitor:", visitor);
    await userData.create(visitor);

    res.json({
      success: true,
      visitor
    });
  } catch (error) {
    console.error("Tracking error:", error.message);

    res.status(500).json({
      success: false,
      error: error.message
    });
  }
});

async function startServer() {
  try {
    const database = await connectToMongoDB();
    userData = await UserData.initialize(database);

    app.listen(5000, () => {
      console.log("Tracker running on port 5000");
    });
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error.message);
    process.exit(1);
  }
}

startServer();