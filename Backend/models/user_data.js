
import mongoose from "mongoose";

const userDataSchema = new mongoose.Schema(
  {
    ip: {
      type: String,
      required: true,
      index: true,
    },

    location: {
      city: { type: String, default: null },
      region: { type: String, default: null },
      country: { type: String, default: null },
      countryCode: { type: String, default: null },
      continent: { type: String, default: null },
      postalCode: { type: String, default: null },
      latitude: { type: Number, default: null },
      longitude: { type: Number, default: null },
      timezone: { type: String, default: null },
    },

    network: {
      isp: { type: String, default: null },
      organization: { type: String, default: null },
    },

    device: {
      browser: { type: String, default: null },
      os: { type: String, default: null },
      type: {
        type: String,
        default: "Unknown",
      },
      userAgent: { type: String, default: null },
    },

    page: {
      type: String,
      default: null,
    },

    referrer: {
      type: String,
      default: null,
    },

    // Vercel geolocation information
    vercelCountry: {
      type: String,
      default: null,
    },

    vercelRegion: {
      type: String,
      default: null,
    },

    // Visitor timestamp
    time: {
      type: Date,
      default: Date.now,
      index: true,
    },

    createdAt: {
      type: Date,
      default: Date.now,
      index: true,
    },
  },
  {
    collection: "user_data",
    versionKey: false,
  }
);

export default mongoose.models.UserData ||
  mongoose.model("UserData", userDataSchema);
