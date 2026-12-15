import type { Request, Response } from "express";

import { asyncHandler } from "../utils/asyncHandler";
import { ApiError } from "../utils/ApiError";
import { sendSuccess } from "../utils/ApiResponse";
import {
  getVapidPublicKey,
  subscribeUser,
  unsubscribeUser,
} from "../services/push.service";

export const getPublicKey = asyncHandler(async (_request: Request, response: Response) => {
  sendSuccess(response, 200, "Push configuration retrieved", {
    publicKey: getVapidPublicKey() ?? null,
  });
});

export const subscribe = asyncHandler(async (request: Request, response: Response) => {
  if (!request.user) throw new ApiError(401, "Authentication required");
  const subscription = {
    endpoint: request.body.endpoint as string,
    expirationTime:
      typeof request.body.expirationTime === "number"
        ? request.body.expirationTime
        : undefined,
    keys: request.body.keys as { p256dh: string; auth: string },
    createdAt: new Date(),
  };
  await subscribeUser(
    request.user.id.toString(),
    subscription,
    request.headers["user-agent"],
  );
  sendSuccess(response, 201, "Push subscription saved", null);
});

export const unsubscribe = asyncHandler(async (request: Request, response: Response) => {
  if (!request.user) throw new ApiError(401, "Authentication required");
  const endpoint =
    typeof request.body.endpoint === "string" ? request.body.endpoint : "";
  if (!endpoint) throw new ApiError(400, "Subscription endpoint is required");
  await unsubscribeUser(request.user.id.toString(), endpoint);
  sendSuccess(response, 200, "Push subscription removed", null);
});
