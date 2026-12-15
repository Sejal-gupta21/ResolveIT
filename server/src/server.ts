import "dotenv/config";

import { createApp } from "./app";
import { connectDatabase, disconnectDatabase } from "./config/database";
import { getEnvironment } from "./config/env";

async function startServer() {
  const environment = getEnvironment();

  if (environment.MONGODB_URI) {
    await connectDatabase(environment.MONGODB_URI);
  } else {
    console.warn("MONGODB_URI is not configured; starting API without a database");
  }

  const app = createApp();
  const server = app.listen(environment.PORT, () => {
    console.log(
      `ResolveIT API listening on http://localhost:${environment.PORT}`,
    );
  });

  const shutdown = (signal: string) => {
    console.log(`${signal} received; shutting down ResolveIT API`);
    server.close(async () => {
      await disconnectDatabase();
      process.exit(0);
    });
  };

  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
}

startServer().catch((error: unknown) => {
  console.error("Failed to start ResolveIT API", error);
  process.exitCode = 1;
});
