import "dotenv/config";

import mongoose from "mongoose";

import { connectDatabase, disconnectDatabase } from "../config/database";
import { getEnvironment } from "../config/env";

async function reset() {
  const environment = getEnvironment();
  if (!environment.MONGODB_URI) {
    throw new Error("MONGODB_URI is required to reset the database");
  }
  if (environment.NODE_ENV === "production") {
    throw new Error("Database reset is prohibited in production");
  }

  await connectDatabase(environment.MONGODB_URI);
  await mongoose.connection.db?.dropDatabase();
  console.log("ResolveIT development database reset");
}

reset()
  .catch((error: unknown) => {
    console.error("Database reset failed", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await disconnectDatabase();
  });
