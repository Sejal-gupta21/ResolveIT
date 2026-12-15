import bcrypt from "bcryptjs";
import jwt, { type SignOptions } from "jsonwebtoken";

import { User } from "../models/User.model";
import { ApiError } from "../utils/ApiError";
import type { UserPreferences } from "../models/User.model";

export interface AuthUser {
  id: string;
  name: string;
  email: string;
  role: "CUSTOMER" | "AGENT" | "ADMIN";
  avatarUrl?: string;
  isActive: boolean;
  preferences: UserPreferences;
  createdAt: Date;
  updatedAt: Date;
}

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new ApiError(
      500,
      "Authentication configuration is missing",
      [],
    );
  }
  return secret;
}

function toAuthUser(user: {
  _id: string | { toString(): string };
  name: string;
  email: string;
  role: "CUSTOMER" | "AGENT" | "ADMIN";
  avatarUrl?: string;
  isActive: boolean;
  preferences?: UserPreferences;
  createdAt: Date;
  updatedAt: Date;
}): AuthUser {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
    isActive: user.isActive,
    preferences: user.preferences ?? {
      emailNotifications: true,
      desktopNotifications: false,
    },
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export function createAuthToken(userId: string): string {
  const options: SignOptions = { expiresIn: "7d" };
  return jwt.sign({ sub: userId }, getJwtSecret(), {
    ...options,
    algorithm: "HS256",
  });
}

export async function registerCustomer(input: {
  name: string;
  email: string;
  password: string;
}) {
  const existingUser = await User.findOne({ email: input.email });
  if (existingUser) {
    throw new ApiError(409, "An account with this email already exists");
  }

  const passwordHash = await bcrypt.hash(input.password, 12);
  const user = await User.create({
    name: input.name,
    email: input.email,
    passwordHash,
    role: "CUSTOMER",
  });

  return toAuthUser(user);
}

export async function loginUser(input: {
  email: string;
  password: string;
}) {
  const user = await User.findOne({ email: input.email }).select(
    "+passwordHash",
  );

  if (!user) {
    throw new ApiError(401, "Invalid email or password");
  }

  if (!user.isActive) {
    throw new ApiError(403, "This account has been deactivated");
  }

  if (!user.passwordHash) {
    throw new ApiError(401, "Invalid email or password");
  }

  const passwordMatches = await bcrypt.compare(
    input.password,
    user.passwordHash,
  );
  if (!passwordMatches) {
    throw new ApiError(401, "Invalid email or password");
  }

  return toAuthUser(user);
}

export async function getUserById(userId: string) {
  const user = await User.findById(userId);
  if (!user || !user.isActive) {
    throw new ApiError(401, "User session is invalid");
  }
  return toAuthUser(user);
}
