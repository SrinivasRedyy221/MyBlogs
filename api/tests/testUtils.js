import mongoose from "mongoose";
import { MongoMemoryServer } from "mongodb-memory-server";

let mongo;

export async function startMemoryMongo() {
  mongo = await MongoMemoryServer.create();
  const uri = mongo.getUri();
  await mongoose.connect(uri);
  return uri;
}

export async function stopMemoryMongo() {
  await mongoose.disconnect();
  if (mongo) await mongo.stop();
  mongo = undefined;
}

export async function buildApp({ databaseUrl }) {
  // Ensure required env exists for config validation
  process.env.DATABASE = databaseUrl;
  process.env.JWT_ACCESS_SECRET ||= "test_access_secret";
  process.env.JWT_REFRESH_SECRET ||= "test_refresh_secret";
  process.env.NODE_ENV ||= "test";
  const mod = await import("../app.js");
  return mod.createApp();
}

