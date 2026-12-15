import { Router } from "express";

import {
  list,
  markAllRead,
  markRead,
} from "../controllers/notification.controller";
import { authenticate } from "../middleware/authenticate";
import { validateBody } from "../middleware/validate";
import { pushSubscriptionSchema } from "../validators/push.validator";
import {
  getPublicKey,
  subscribe,
  unsubscribe,
} from "../controllers/push.controller";

export const notificationRouter = Router();

notificationRouter.use(authenticate);
notificationRouter.get("/", list);
notificationRouter.get("/push/public-key", getPublicKey);
notificationRouter.post(
  "/push/subscribe",
  validateBody(pushSubscriptionSchema),
  subscribe,
);
notificationRouter.post("/push/unsubscribe", unsubscribe);
notificationRouter.patch("/read-all", markAllRead);
notificationRouter.patch("/:id/read", markRead);
