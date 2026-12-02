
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
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type"],
  })
);

app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.send("Tracker is running");
});

// Get visitor IP
function getVisitorIP(req) {
  const forwarded = req.headers["x-forwarded-for"];

  return forwarded
    ? forwarded.split(",")[0].trim()
    : req.socket.remoteAddress || "Unknown";
}

// Browser and device detection
function getDeviceInfo(userAgent = "") {
  const ua = userAgent.toLowerCase();

  const browser = ua.includes("edg/")
    ? "Edge"
    : ua.includes("chrome/")
    ? "Chrome"
    : ua.includes("firefox/")
    ? "Firefox"
    : ua.includes("safari/")
    ? "Safari"
    : "Unknown";

  const os = ua.includes("windows")
    ? "Windows"
    : ua.includes("android")
    ? "Android"
    : ua.includes("iphone") || ua.includes("ipad")
    ? "iOS"
    : ua.includes("mac os")
    ? "macOS"
    : ua.includes("linux")
    ? "Linux"
    : "Unknown";

  const type = /ipad|tablet/i.test(ua)
    ? "Tablet"
    : /mobile|android|iphone/i.test(ua)
    ? "Mobile"
    : "Desktop";

  return {
    browser,
    os,
    type,
    userAgent,
  };
}

// Track visitor
app.post("/track", async (req, res) => {
  try {
    const ip = getVisitorIP(req);
    const userAgent = req.headers["user-agent"] || "";

    let geo = {};

    // Check whether IP is public
    const isPublicIP =
      ip !== "Unknown" &&
      !/^(127\.|10\.|192\.168\.|::1|::ffff:127\.|169\.254\.)/.test(ip);

    if (isPublicIP) {
      const response = await fetch(
        `https://ipapi.co/${encodeURIComponent(ip)}/json/`
      );

      if (response.ok) {
        const data = await response.json();

        if (!data.error) {
          geo = data;
        }
      }
    }

    const visitor = await UserData.create({
      ip,

      location: {
        city: geo.city || null,
        region: geo.region || null,
        country: geo.country_name || null,
        countryCode: geo.country_code || null,
        continent: geo.continent_code || null,
        postalCode: geo.postal || null,
        latitude: geo.latitude ?? null,
        longitude: geo.longitude ?? null,
        timezone: geo.timezone || null,
      },

      network: {
        isp: geo.org || null,
        organization: geo.org || null,
      },

      device: getDeviceInfo(userAgent),

      page: req.body?.page || null,
      referrer: req.headers.referer || null,
    });

    return res.status(201).json({
      success: true,
      message: "Visitor tracked successfully",
      visitorId: visitor._id,
      location: visitor.location,
    });
  } catch (error) {
    console.error("Tracking error:", error);

    return res.status(500).json({
      success: false,
      message: "Visitor tracking failed",
    });
  }
});

// Start server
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
