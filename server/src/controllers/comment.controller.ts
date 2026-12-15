import type { Request, Response } from "express";

import {
  createComment,
  listActivities,
  listComments,
} from "../services/comment.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/ApiResponse";

function requireUser(request: Request) {
  if (!request.user) {
    throw new Error("Authenticated user context is missing");
  }
  return request.user;
}

function getTicketId(request: Request): string {
  return Array.isArray(request.params.id)
    ? request.params.id[0]
    : request.params.id;
}

export const create = asyncHandler(async (request: Request, response: Response) => {
  const comment = await createComment(
    getTicketId(request),
    requireUser(request),
    request.body,
  );
  sendSuccess(response, 201, "Comment added successfully", { comment });
});

export const list = asyncHandler(async (request: Request, response: Response) => {
  const comments = await listComments(getTicketId(request), requireUser(request));
  sendSuccess(response, 200, "Comments retrieved successfully", { comments });
});

export const activities = asyncHandler(async (request: Request, response: Response) => {
  const result = await listActivities(
    getTicketId(request),
    requireUser(request),
  );
  sendSuccess(response, 200, "Ticket activities retrieved successfully", {
    activities: result,
  });
});
