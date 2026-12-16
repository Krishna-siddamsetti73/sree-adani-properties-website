import { MongoClient } from "mongodb";

const configuredDatabaseName = process.env.MONGODB_DB?.trim() ?? "";
const databaseNamePattern = /^[A-Za-z0-9_-]{1,63}$/;

export const databaseName = databaseNamePattern.test(configuredDatabaseName)
  ? configuredDatabaseName
  : "sree_avani_properties";

if (!process.env.MONGODB_URI) {
  throw new Error("MONGODB_URI is required to connect to MongoDB.");
}

const globalMongo = globalThis as typeof globalThis & {
  mongoClient?: MongoClient;
};

export const mongoClient =
  globalMongo.mongoClient ?? new MongoClient(process.env.MONGODB_URI);

if (process.env.NODE_ENV !== "production") {
  globalMongo.mongoClient = mongoClient;
}

export async function getDatabase() {
  await mongoClient.connect();
  return mongoClient.db(databaseName);
}
