import type { NextFunction, Request, Response } from "express";
import jwt from "jsonwebtoken";

import { User } from "../models/User.model";
import { authenticate } from "./authenticate";
import { ApiError } from "../utils/ApiError";

jest.mock("../models/User.model", () => ({
  User: {
    findById: jest.fn(),
  },
}));

describe("authenticate middleware", () => {
  beforeAll(() => {
    process.env.JWT_SECRET =
      "test-only-jwt-secret-with-at-least-32-characters";
  });

  it("rejects requests without an authentication cookie", async () => {
    const request = { cookies: {} } as Request;
    let result: unknown;
    await authenticate(
      request,
      {} as Response,
      ((error?: unknown) => {
        result = error;
      }) as NextFunction,
    );

    expect(result).toBeInstanceOf(ApiError);
    expect((result as ApiError).statusCode).toBe(401);
  });

  it("attaches a safe authenticated user", async () => {
    const token = jwt.sign(
      { sub: "507f1f77bcf86cd799439011" },
      process.env.JWT_SECRET as string,
    );
    const request = {
      cookies: { resolveit_token: token },
    } as unknown as Request;
    const next = jest.fn();

    jest.mocked(User.findById).mockResolvedValue({
      _id: "507f1f77bcf86cd799439011",
      name: "Test Agent",
      email: "agent@example.com",
      role: "AGENT",
      isActive: true,
    });

    await authenticate(request, {} as Response, next);

    expect(request.user).toMatchObject({
      name: "Test Agent",
      role: "AGENT",
    });
    expect(next).toHaveBeenCalledWith();
  });

  it("rejects invalid JWT values", async () => {
    const request = {
      cookies: { resolveit_token: "invalid-token" },
    } as unknown as Request;
    let result: unknown;

    await authenticate(
      request,
      {} as Response,
      ((error?: unknown) => {
        result = error;
      }) as NextFunction,
    );

    expect(result).toBeInstanceOf(ApiError);
    expect((result as ApiError).statusCode).toBe(401);
  });
});
