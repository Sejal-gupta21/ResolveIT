import { Router } from "express";

import { sendSuccess } from "../utils/ApiResponse";
import { authRouter } from "./auth.routes";
import { ticketRouter } from "./ticket.routes";
import { categoryRouter } from "./category.routes";
import { userRouter } from "./user.routes";
import { analyticsRouter } from "./analytics.routes";
import { notificationRouter } from "./notification.routes";
import mongoose from "mongoose";

export const apiRouter = Router();

apiRouter.use("/auth", authRouter);
apiRouter.use("/tickets", ticketRouter);
apiRouter.use("/categories", categoryRouter);
apiRouter.use("/users", userRouter);
apiRouter.use("/analytics", analyticsRouter);
apiRouter.use("/notifications", notificationRouter);

apiRouter.get("/health", (_request, response) => {
  sendSuccess(response, 200, "ResolveIT API is healthy", {
    service: "ResolveIT API",
    status: "ok",
    database:
      mongoose.connection.readyState === 1 ? "connected" : "disconnected",
  });
});
