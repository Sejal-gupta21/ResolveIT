import type { Request, Response } from "express";

import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";
import {
  createAuthToken,
  getUserById,
  loginUser,
  registerCustomer,
} from "../services/auth.service";
import {
  getPreferences,
  updatePreferences,
} from "../services/preferences.service";

function setAuthCookie(response: Response, token: string) {
  const isProduction = process.env.NODE_ENV === "production";
  response.cookie("resolveit_token", token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    domain: undefined,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: "/",
  });
}

export const register = asyncHandler(async (request: Request, response: Response) => {
  const user = await registerCustomer(request.body);
  const token = createAuthToken(user.id);
  setAuthCookie(response, token);
  sendSuccess(response, 201, "Registration successful", { user });
});

export const login = asyncHandler(async (request: Request, response: Response) => {
  const user = await loginUser(request.body);
  const token = createAuthToken(user.id);
  setAuthCookie(response, token);
  sendSuccess(response, 200, "Login successful", { user });
});

export const logout = asyncHandler(async (_request: Request, response: Response) => {
  const isProduction = process.env.NODE_ENV === "production";
  response.clearCookie("resolveit_token", {
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? "none" : "lax",
    path: "/",
  });
  sendSuccess(response, 200, "Logout successful", null);
});

export const me = asyncHandler(async (request: Request, response: Response) => {
  if (!request.user) {
    throw new Error("Authenticated user context is missing");
  }
  const user = await getUserById(String(request.user.id));
  sendSuccess(response, 200, "Session restored", { user });
});

export const preferences = asyncHandler(async (request: Request, response: Response) => {
  if (!request.user) {
    throw new ApiError(401, "Authentication required");
  }
  sendSuccess(
    response,
    200,
    "Preferences retrieved successfully",
    { preferences: await getPreferences(request.user.id) },
  );
});

export const updatePreferenceSettings = asyncHandler(
  async (request: Request, response: Response) => {
    if (!request.user) {
      throw new ApiError(401, "Authentication required");
    }
    sendSuccess(
      response,
      200,
      "Preferences updated successfully",
      {
        preferences: await updatePreferences(request.user.id, request.body),
      },
    );
  },
);
