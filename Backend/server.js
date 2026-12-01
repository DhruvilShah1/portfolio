import express from "express";
import cors from "cors";

const app = express();

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://portfolio-five-lilac-0e55p50e8p.vercel.app/"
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

    // IP Geolocation
    const response = await fetch(`https://ipapi.co/${ip}/json/`);

    if (!response.ok) {
      throw new Error(`IP API failed: ${response.status}`);
    }

    const location = await response.json();

    const visitor = {
      ip,
      city: location.city || null,
      region: location.region || null,
      country: location.country_name || null,
      isp: location.org || null,
      latitude: location.latitude || null,
      longitude: location.longitude || null,
      page,
      userAgent,
      time: new Date().toISOString(),

      // Vercel fallback
      vercelCountry: req.headers["x-vercel-ip-country"] || null,
      vercelRegion: req.headers["x-vercel-ip-country-region"] || null
    };

    console.log("Visitor:", visitor);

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

app.listen(5000, () => {
  console.log("Tracker running on port 5000");
});