import type { NextFunction, Request, Response } from "express";

import { authorize } from "./authorize";
import { ApiError } from "../utils/ApiError";

describe("authorize middleware", () => {
  it("allows an allowed role", () => {
    const next = jest.fn();
    const request = {
      user: {
        id: "507f1f77bcf86cd799439011",
        name: "Admin",
        email: "admin@example.com",
        role: "ADMIN",
        isActive: true,
      },
    } as unknown as Request;

    authorize("ADMIN")(request, {} as Response, next);

    expect(next).toHaveBeenCalledWith();
  });

  it("rejects a role outside the allowlist", () => {
    let result: unknown;
    const request = {
      user: {
        id: "507f1f77bcf86cd799439011",
        name: "Customer",
        email: "customer@example.com",
        role: "CUSTOMER",
        isActive: true,
      },
    } as unknown as Request;

    authorize("ADMIN")(
      request,
      {} as Response,
      ((error?: unknown) => {
        result = error;
      }) as NextFunction,
    );

    expect(result).toBeInstanceOf(ApiError);
    expect((result as ApiError).statusCode).toBe(403);
  });
});
