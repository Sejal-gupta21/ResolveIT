import type { NextFunction, Request, Response } from "express";

import { ApiError } from "../utils/ApiError";

export function authorize(...allowedRoles: Array<"CUSTOMER" | "AGENT" | "ADMIN">) {
  return (request: Request, _response: Response, next: NextFunction) => {
    if (!request.user) {
      next(new ApiError(401, "Authentication required"));
      return;
    }

    if (!allowedRoles.includes(request.user.role)) {
      next(new ApiError(403, "You do not have permission to perform this action"));
      return;
    }

    next();
  };
}
