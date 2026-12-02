
import mongoose from "mongoose";

const userDataSchema = new mongoose.Schema(

{
  $jsonSchema: {
    bsonType: "object",

    required: [
      "ip",
      "time",
      "createdAt",
      "updatedAt"
    ],

    additionalProperties: false,

    properties: {
      _id: {
        bsonType: "objectId"
      },

      ip: {
        bsonType: "string"
      },

      city: {
        bsonType: ["string", "null"]
      },

      region: {
        bsonType: ["string", "null"]
      },

      country: {
        bsonType: ["string", "null"]
      },

      isp: {
        bsonType: ["string", "null"]
      },

      latitude: {
        bsonType: [
          "double",
          "int",
          "long",
          "decimal",
          "null"
        ]
      },

      longitude: {
        bsonType: [
          "double",
          "int",
          "long",
          "decimal",
          "null"
        ]
      },

      page: {
        bsonType: ["string", "null"]
      },

      userAgent: {
        bsonType: ["string", "null"]
      },

      time: {
        bsonType: "date"
      },

      vercelCountry: {
        bsonType: ["string", "null"]
      },

      vercelRegion: {
        bsonType: ["string", "null"]
      },

      createdAt: {
        bsonType: "date"
      },

      updatedAt: {
        bsonType: "date"
      }
    }
  }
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
