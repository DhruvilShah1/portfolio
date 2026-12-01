const collectionName = "user_data";
const nullableString = { bsonType: ["string", "null"] };
const nullableNumber = {
  bsonType: ["double", "int", "long", "decimal", "null"]
};

export const userDataSchema = {
  bsonType: "object",
  required: ["ip", "time", "createdAt"],
  additionalProperties: false,
  properties: {
    _id: { bsonType: "objectId" },
    ip: { bsonType: "string" },
    city: nullableString,
    region: nullableString,
    country: nullableString,
    isp: nullableString,
    latitude: nullableNumber,
    longitude: nullableNumber,
    page: nullableString,
    userAgent: nullableString,
    time: { bsonType: "date" },
    vercelCountry: nullableString,
    vercelRegion: nullableString,
    createdAt: { bsonType: "date" }
  }
};

function nullableCoordinate(value) {
  if (value == null || value === "") {
    return null;
  }

  const coordinate = Number(value);
  return Number.isFinite(coordinate) ? coordinate : null;
}

export default class UserData {
  static async initialize(database) {
    const collectionExists = await database
      .listCollections({ name: collectionName }, { nameOnly: true })
      .hasNext();

    if (!collectionExists) {
      try {
        await database.createCollection(collectionName, {
          validator: { $jsonSchema: userDataSchema },
          validationLevel: "strict",
          validationAction: "error"
        });
      } catch (error) {
        if (error.code !== 48) {
          throw error;
        }
      }
    }

    return new UserData(database.collection(collectionName));
  }

  constructor(collection) {
    this.collection = collection;
  }

  async create(visitor) {
    const time = visitor.time == null ? new Date() : new Date(visitor.time);
    if (Number.isNaN(time.getTime())) {
      throw new TypeError("Visitor time must be a valid date");
    }

    const document = {
      ip: visitor.ip,
      city: visitor.city ?? null,
      region: visitor.region ?? null,
      country: visitor.country ?? null,
      isp: visitor.isp ?? null,
      latitude: nullableCoordinate(visitor.latitude),
      longitude: nullableCoordinate(visitor.longitude),
      page: visitor.page ?? null,
      userAgent: visitor.userAgent ?? null,
      time,
      vercelCountry: visitor.vercelCountry ?? null,
      vercelRegion: visitor.vercelRegion ?? null,
      createdAt: new Date()
    };

    return this.collection.insertOne(document);
  }
}
