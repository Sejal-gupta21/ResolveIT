import { Router } from "express";

import { list, retrieve, update, updateStatus } from "../controllers/user.controller";
import { authenticate } from "../middleware/authenticate";
import { authorize } from "../middleware/authorize";
import { validateBody } from "../middleware/validate";
import { updateUserSchema, updateUserStatusSchema } from "../validators/user.validator";

export const userRouter = Router();

userRouter.use(authenticate, authorize("ADMIN"));
userRouter.get("/", list);
userRouter.get("/:id", retrieve);
userRouter.patch("/:id", validateBody(updateUserSchema), update);
userRouter.patch("/:id/status", validateBody(updateUserStatusSchema), updateStatus);
