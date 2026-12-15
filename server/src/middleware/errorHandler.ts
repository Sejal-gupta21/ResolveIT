import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";

import { ApiError } from "../utils/ApiError";

export function errorHandler(
  error: unknown,
  _request: Request,
  response: Response,
  _next: NextFunction,
) {
  void _next;

  if (error instanceof ZodError) {
    return response.status(400).json({
      success: false,
      message: "Invalid request",
      errors: error.issues,
    });
  }

  if (error instanceof ApiError) {
    return response.status(error.statusCode).json({
      success: false,
      message: error.message,
      errors: error.errors,
    });
  }

  if (
    error instanceof SyntaxError &&
    "status" in error &&
    error.status === 400
  ) {
    return response.status(400).json({
      success: false,
      message: "Invalid JSON request body",
      errors: [],
    });
  }

  if (process.env.NODE_ENV !== "production") {
    console.error(error);
  } else {
    console.error("Unhandled API error", {
      name: error instanceof Error ? error.name : "UnknownError",
    });
  }

  return response.status(500).json({
    success: false,
    message: "Internal server error",
    errors: process.env.NODE_ENV === "production" ? [] : [String(error)],
  });
}
