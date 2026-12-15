import type { Request, Response } from "express";

import { getUser, listUsers, updateUser } from "../services/user.service";
import { asyncHandler } from "../utils/asyncHandler";
import { sendSuccess } from "../utils/ApiResponse";

export const list = asyncHandler(async (request: Request, response: Response) => {
  const role =
    typeof request.query.role === "string" &&
    ["CUSTOMER", "AGENT", "ADMIN"].includes(request.query.role)
      ? request.query.role as "CUSTOMER" | "AGENT" | "ADMIN"
      : undefined;
  const search =
    typeof request.query.search === "string" ? request.query.search : undefined;
  const result = await listUsers({
    page: Number(request.query.page ?? 1),
    limit: Number(request.query.limit ?? 20),
    role,
    search,
  });
  sendSuccess(response, 200, "Users retrieved successfully", result);
});

export const retrieve = asyncHandler(async (request: Request, response: Response) => {
  const id = Array.isArray(request.params.id) ? request.params.id[0] : request.params.id;
  sendSuccess(response, 200, "User retrieved successfully", {
    user: await getUser(id),
  });
});

export const update = asyncHandler(async (request: Request, response: Response) => {
  const id = Array.isArray(request.params.id) ? request.params.id[0] : request.params.id;
  sendSuccess(response, 200, "User updated successfully", {
    user: await updateUser(id, request.body),
  });
});

export const updateStatus = update;
