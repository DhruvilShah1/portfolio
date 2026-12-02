
import express from "express";
import cors from "cors";
import { connectToMongoDB } from "./db.js";
import router from "./Router/api.js";
const app = express();

app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://portfolio-five-lilac-0e55p50e8p.vercel.app",
    ],
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

// Health check
app.get("/", (req, res) => {
  res.send("Tracker is running");
});

app.use(
  "/api",
  async (req, res, next) => {
    try {
      await connectToMongoDB();
      next();
    } catch (error) {
      console.error("API database connection failed:", error.message);
      next(error);
    }
  },
  router
);

export default app;

// Start server
async function startServer() {
  try {
    await connectToMongoDB();

    app.listen(5000, () => {
      console.log("Tracker running on port 5000");
    });

  } catch (error) {
    console.error(
      "Failed to connect to MongoDB:",
      error.message
    );

    process.exit(1);
  }
}

if (!process.env.VERCEL) {
  startServer();
}
