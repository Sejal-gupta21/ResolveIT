import type { Request, Response } from "express";

import { createApp } from "../app";
import { connectDatabase } from "../config/database";
import { getEnvironment } from "../config/env";

const app = createApp();

export async function vercelHandler(
  request: Request,
  response: Response,
): Promise<void> {
  const environment = getEnvironment();

  if (!environment.MONGODB_URI) {
    throw new Error("MONGODB_URI is required to run the API on Vercel");
  }

  await connectDatabase(environment.MONGODB_URI);
  app(request, response);
}
