import mongoose from "mongoose";

export async function connectDatabase(mongoUri: string): Promise<void> {
  await mongoose.connect(mongoUri);
  console.log("MongoDB connected");
}

export async function disconnectDatabase(): Promise<void> {
  await mongoose.disconnect();
}
