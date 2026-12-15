import { Types } from "mongoose";

import { User } from "../models/User.model";
import { ApiError } from "../utils/ApiError";

export async function listUsers(filters: {
  page: number;
  limit: number;
  role?: "CUSTOMER" | "AGENT" | "ADMIN";
  search?: string;
}) {
  const query: Record<string, unknown> = {};
  if (filters.role) query.role = filters.role;
  if (filters.search) {
    query.$or = [
      { name: { $regex: filters.search, $options: "i" } },
      { email: { $regex: filters.search, $options: "i" } },
    ];
  }

  const skip = (filters.page - 1) * filters.limit;
  const [users, total] = await Promise.all([
    User.find(query)
      .select("name email role avatarUrl isActive createdAt")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(filters.limit),
    User.countDocuments(query),
  ]);

  return {
    users: users.map((user) => ({
      id: user._id.toString(),
      name: user.name,
      email: user.email,
      role: user.role,
      avatarUrl: user.avatarUrl,
      isActive: user.isActive,
      createdAt: user.createdAt,
      updatedAt: user.updatedAt,
    })),
    pagination: {
      page: filters.page,
      limit: filters.limit,
      total,
      totalPages: Math.ceil(total / filters.limit),
    },
  };
}

export async function getUser(userId: string) {
  if (!Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }
  const user = await User.findById(userId).select(
    "name email role avatarUrl isActive createdAt",
  );
  if (!user) throw new ApiError(404, "User not found");
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

export async function updateUser(
  userId: string,
  input: {
    name?: string;
    role?: "CUSTOMER" | "AGENT" | "ADMIN";
    isActive?: boolean;
  },
) {
  if (!Types.ObjectId.isValid(userId)) {
    throw new ApiError(400, "Invalid user ID");
  }
  const user = await User.findById(userId);
  if (!user) throw new ApiError(404, "User not found");

  if (input.name !== undefined) user.name = input.name;
  if (input.role !== undefined) user.role = input.role;
  if (input.isActive !== undefined) user.isActive = input.isActive;

  await user.save();
  return {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    role: user.role,
    avatarUrl: user.avatarUrl,
    isActive: user.isActive,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}
