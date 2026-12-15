import { Router } from "express";

import {
  login,
  logout,
  me,
  preferences,
  register,
  updatePreferenceSettings,
} from "../controllers/auth.controller";
import { authenticate } from "../middleware/authenticate";
import { authRateLimiter } from "../middleware/rateLimiter";
import { validateBody } from "../middleware/validate";
import { loginSchema, registerSchema } from "../validators/auth.validator";
import { preferencesSchema } from "../validators/preferences.validator";

export const authRouter = Router();

authRouter.post(
  "/register",
  authRateLimiter,
  validateBody(registerSchema),
  register,
);
authRouter.post("/login", authRateLimiter, validateBody(loginSchema), login);
authRouter.post("/logout", logout);
authRouter.get("/me", authenticate, me);
authRouter.get("/preferences", authenticate, preferences);
authRouter.patch(
  "/preferences",
  authenticate,
  validateBody(preferencesSchema),
  updatePreferenceSettings,
);
