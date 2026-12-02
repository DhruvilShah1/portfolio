
import express from "express";
import cors from "cors";

import { connectToMongoDB } from "./db.js";
import UserData from "./models/user_data.js";

const app = express();

const PORT = process.env.PORT || 5000;

// ========================================
// MIDDLEWARE
// ========================================

const allowedOrigins = [
  "http://localhost:5173",
  "https://portfolio-five-lilac-0e55p50e8p.vercel.app",
];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      // (e.g. server-to-server requests)
      if (!origin || allowedOrigins.includes(origin)) {
        return callback(null, true);
      }

      return callback(new Error("Not allowed by CORS"));
    },
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json({ limit: "10kb" }));

// ========================================
// DATABASE CONNECTION
// ========================================

let databaseConnection;

const ensureDatabaseConnection = async () => {
  if (!databaseConnection) {
    databaseConnection = connectToMongoDB().catch((error) => {
      databaseConnection = null;
      throw error;
    });
  }

  return databaseConnection;
};

// ========================================
// DATABASE MIDDLEWARE
// ========================================

app.use(async (req, res, next) => {
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }

  try {
    await ensureDatabaseConnection();
    next();
  } catch (error) {
    console.error("MongoDB connection error:", error.message);

    return res.status(503).json({
      success: false,
      message: "Database temporarily unavailable",
    });
  }
});

// ========================================
// HELPER FUNCTIONS
// ========================================

// Extract visitor IP
const getVisitorIP = (req) => {
  const headers = req.headers;

  const ip =
    headers["x-vercel-forwarded-for"]?.split(",")[0]?.trim() ||
    headers["x-real-ip"]?.trim() ||
    headers["x-forwarded-for"]?.split(",")[0]?.trim() ||
    req.socket.remoteAddress;

  return typeof ip === "string" && ip.trim()
    ? ip.trim()
    : null;
};

// Decode Vercel city
const decodeCity = (value) => {
  if (typeof value !== "string" || !value.trim()) {
    return null;
  }

  try {
    return decodeURIComponent(value.replace(/\+/g, " "));
  } catch {
    return value;
  }
};

// Validate coordinates
const parseCoordinate = (value, min, max) => {
  if (
    typeof value !== "string" ||
    value.trim() === ""
  ) {
    return null;
  }

  const coordinate = Number(value);

  if (
    !Number.isFinite(coordinate) ||
    coordinate < min ||
    coordinate > max
  ) {
    return null;
  }

  return coordinate;
};

// Validate page
const parsePage = (value) => {
  if (typeof value !== "string") {
    return null;
  }

  const page = value.trim();

  if (!page || page.length > 2048) {
    return null;
  }

  return page;
};

// ========================================
// HEALTH CHECK
// ========================================

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Portfolio Visitor Tracker is running",
    database: "connected",
  });
});

// ========================================
// GET VISITORS
// ========================================

app.get("/visitors", async (req, res) => {
  try {
    const visitors = await UserData.find({})
      .sort({ createdAt: -1 })
      .limit(500)
      .lean();

    return res.status(200).json({
      success: true,
      count: visitors.length,
      visitors,
    });
  } catch (error) {
    console.error("Fetch visitors error:", error);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch visitors",
    });
  }
});

// ========================================
// TRACK VISITOR
// ========================================

app.post("/track", async (req, res) => {
  try {
    const headers = req.headers;

    const ip = getVisitorIP(req);

    if (!ip) {
      return res.status(400).json({
        success: false,
        message: "Unable to determine visitor IP",
      });
    }

    const country =
      headers["x-vercel-ip-country"] || null;

    const region =
      headers["x-vercel-ip-country-region"] || null;

    const city = decodeCity(
      headers["x-vercel-ip-city"]
    );

    const latitude = parseCoordinate(
      headers["x-vercel-ip-latitude"],
      -90,
      90
    );

    const longitude = parseCoordinate(
      headers["x-vercel-ip-longitude"],
      -180,
      180
    );

    const page = parsePage(req.body?.page);

    const userAgent =
      typeof headers["user-agent"] === "string"
        ? headers["user-agent"].slice(0, 1000)
        : null;

    const visitor = await UserData.create({
      ip,
      city,
      region,
      country,
      latitude,
      longitude,
      page,
      userAgent,
      time: new Date(),
      vercelCountry: country,
      vercelRegion: region,
    });

    return res.status(201).json({
      success: true,
      message: "Visitor tracked successfully",
      visitor,
    });
  } catch (error) {
    console.error(
      "Visitor tracking error:",
      error.message,
      error.errInfo?.details || ""
    );

    return res.status(500).json({
      success: false,
      message: "Failed to track visitor",
    });
  }
});

// ========================================
// 404 HANDLER
// ========================================

app.use((req, res) => {
  return res.status(404).json({
    success: false,
    message: "Route not found",
  });
});

// ========================================
// GLOBAL ERROR HANDLER
// ========================================

app.use((error, req, res, next) => {
  console.error("Server error:", error.message);

  if (res.headersSent) {
    return next(error);
  }

  return res.status(500).json({
    success: false,
    message: "Internal server error",
  });
});

// ========================================
// START SERVER
// ========================================

async function startServer() {
  try {
    await ensureDatabaseConnection();

    app.listen(PORT, () => {
      console.log(`Tracker running on port ${PORT}`);
    });
  } catch (error) {
    console.error(
      "Failed to start server:",
      error.message
    );

    process.exit(1);
  }
}

export default app;

// Start only outside Vercel
if (!process.env.VERCEL) {
  startServer();
}
