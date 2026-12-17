import cookieParser from "cookie-parser";
import cors from "cors";
import express from "express";
import helmet from "helmet";
import type { CorsOptions } from "cors";

import { errorHandler } from "./middleware/errorHandler";
import { notFound } from "./middleware/notFound";
import { apiRouter } from "./routes";
import { apiRateLimiter } from "./middleware/rateLimiter";

export function createApp() {
  const app = express();
  const allowedOrigin =
    process.env.CLIENT_ORIGIN ?? "http://localhost:5173";

  if (process.env.VERCEL === "1") {
    app.set("trust proxy", 1);
  }

  app.disable("x-powered-by");
  app.use(helmet());
  const corsOptions: CorsOptions = {
      origin(origin, callback) {
        if (!origin || origin === allowedOrigin) {
          callback(null, true);
          return;
        }
        callback(null, false);
      },
      credentials: true,
  };
  app.use(cors(corsOptions));
  app.use(apiRateLimiter);
  app.use(express.json({ limit: "64kb" }));
  app.use(express.urlencoded({ extended: false, limit: "64kb" }));
  app.use(cookieParser());
  app.use("/api", apiRouter);
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
