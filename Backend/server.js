import express from "express";
import cors from "cors";
import { connectToMongoDB } from "./db.js";
import UserData from "./models/user_data.js";

const app = express();
let databaseConnection;

const ensureDatabaseConnection = () => {
  if (!databaseConnection) {
    databaseConnection = connectToMongoDB().catch((error) => {
      databaseConnection = null;
      throw error;
    });
  }

  return databaseConnection;
};

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://portfolio-five-lilac-0e55p50e8p.vercel.app",
    ],
  })
);

app.use(express.json());

app.use(async (req, res, next) => {
  if (req.method === "OPTIONS") {
    return next();
  }

  try {
    await ensureDatabaseConnection();
    next();
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error.message);
    res.status(500).json({
      success: false,
      error: "Database unavailable",
    });
  }
});

app.get("/", (req, res) => {
  res.send("Tracker is running");
});

const parseCoordinate = (value, min, max) => {
  if (typeof value !== "string" || value.trim() === "") {
    return null;
  }

  const coordinate = Number(value);
  return Number.isFinite(coordinate) && coordinate >= min && coordinate <= max
    ? coordinate
    : null;
};

// GET VISITORS
app.get("/visitors", async (req, res) => {
  try {
    const visitors = await UserData.find({})
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    console.log("Fetched visitors:", visitors.length);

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

    if (typeof ip !== "string" || ip.trim() === "") {
      return res.status(400).json({
        success: false,
        error: "Unable to determine visitor IP address",
      });
    }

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
      latitude: parseCoordinate(headers["x-vercel-ip-latitude"], -90, 90),
      longitude: parseCoordinate(headers["x-vercel-ip-longitude"], -180, 180),
      page: typeof req.body?.page === "string" ? req.body.page : null,
      userAgent: headers["user-agent"],
      time: new Date(),
      vercelCountry: headers["x-vercel-ip-country"] || null,
      vercelRegion: headers["x-vercel-ip-country-region"] || null,
    };

    const savedVisitor = await UserData.create(visitor);

    res.json({
      success: true,
      visitor: savedVisitor,
    });
  } catch (error) {
    console.error("Tracking error:", error.message, error.errInfo?.details || "");

    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

async function startServer() {
  try {
    await ensureDatabaseConnection();

    app.listen(5000, () => {
      console.log("Tracker running on port 5000");
    });
  } catch (error) {
    console.error("Failed to connect to MongoDB:", error.message);
    process.exit(1);
  }
}

export default app;

if (!process.env.VERCEL) {
  startServer();
}