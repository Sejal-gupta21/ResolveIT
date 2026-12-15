import type { NextFunction, Request, Response } from "express";
import jwt, { type JwtPayload } from "jsonwebtoken";

import { User } from "../models/User.model";
import { ApiError } from "../utils/ApiError";

export async function authenticate(
  request: Request,
  _response: Response,
  next: NextFunction,
) {
  try {
    const token = request.cookies?.resolveit_token as string | undefined;
    if (!token) {
      throw new ApiError(401, "Authentication required");
    }

    const secret = process.env.JWT_SECRET;
    if (!secret || secret.length < 32) {
      throw new ApiError(500, "Authentication configuration is missing");
    }

    const decoded = jwt.verify(token, secret, {
      algorithms: ["HS256"],
    }) as JwtPayload;
    if (!decoded.sub) {
      throw new ApiError(401, "Authentication token is invalid");
    }

    const user = await User.findById(decoded.sub);
    if (!user || !user.isActive) {
      throw new ApiError(401, "Authentication token is invalid");
    }

    request.user = {
      id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
    };
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      next(new ApiError(401, "Authentication token has expired"));
      return;
    }
    if (error instanceof jwt.JsonWebTokenError) {
      next(new ApiError(401, "Authentication token is invalid"));
      return;
    }
    next(error);
  }
}
