
import mongoose from "mongoose";

const userDataSchema = new mongoose.Schema(
  {
    // Visitor IP address
    ip: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    // Geolocation information
    city: {
      type: String,
      default: null,
      trim: true,
      maxlength: 150,
    },

    region: {
      type: String,
      default: null,
      trim: true,
      maxlength: 150,
    },

    country: {
      type: String,
      default: null,
      trim: true,
      maxlength: 100,
    },

    // Internet Service Provider
    isp: {
      type: String,
      default: null,
      trim: true,
      maxlength: 200,
    },

    // Geographic coordinates
    latitude: {
      type: Number,
      default: null,
      min: -90,
      max: 90,
    },

    longitude: {
      type: Number,
      default: null,
      min: -180,
      max: 180,
    },

    // Visited page
    page: {
      type: String,
      default: null,
      maxlength: 2048,
    },

    // Browser and device information
    userAgent: {
      type: String,
      default: null,
      maxlength: 1000,
    },

    // Visitor tracking time
    time: {
      type: Date,
      default: Date.now,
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
  },
  {
    timestamps: true,
    versionKey: false,
    collection: "user_data",
  }
);

// ========================================
// INDEXES
// ========================================

// Faster latest visitor queries
userDataSchema.index({ createdAt: -1 });

// Optional location filtering
userDataSchema.index({
  country: 1,
  region: 1,
});

const UserData = mongoose.model(
  "UserData",
  userDataSchema
);

export default UserData;
