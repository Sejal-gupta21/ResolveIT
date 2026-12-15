import type { Request, Response } from "express";

import {
  listNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from "../services/notification.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/ApiResponse";
import { ApiError } from "../utils/ApiError";

export const list = asyncHandler(async (request: Request, response: Response) => {
  if (!request.user) throw new ApiError(401, "Authentication required");
  const result = await listNotifications(request.user.id);
  sendSuccess(response, 200, "Notifications retrieved successfully", result);
});

export const markRead = asyncHandler(async (request: Request, response: Response) => {
  if (!request.user) throw new ApiError(401, "Authentication required");
  const id = Array.isArray(request.params.id)
    ? request.params.id[0]
    : request.params.id;
  const notification = await markNotificationRead(id, request.user.id);
  sendSuccess(response, 200, "Notification marked as read", { notification });
});

export const markAllRead = asyncHandler(async (request: Request, response: Response) => {
  if (!request.user) throw new ApiError(401, "Authentication required");
  await markAllNotificationsRead(request.user.id);
  sendSuccess(response, 200, "All notifications marked as read", null);
});
