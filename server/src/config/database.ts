import mongoose from "mongoose";

let connectionPromise: Promise<void> | undefined;

export async function connectDatabase(mongoUri: string): Promise<void> {
  if (mongoose.connection.readyState === 1) {
    return;
  }

  if (!connectionPromise) {
    connectionPromise = mongoose
      .connect(mongoUri, { maxPoolSize: 5 })
      .then(() => {
        console.log("MongoDB connected");
      })
      .catch((error: unknown) => {
        connectionPromise = undefined;
        throw error;
      });
  }

  await connectionPromise;
}

export async function disconnectDatabase(): Promise<void> {
  try {
    await mongoose.disconnect();
  } finally {
    connectionPromise = undefined;
  }
}
