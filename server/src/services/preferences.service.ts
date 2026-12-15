import { Types } from "mongoose";

import { User, type UserPreferences } from "../models/User.model";
import { ApiError } from "../utils/ApiError";

export async function getPreferences(userId: Types.ObjectId) {
  const user = await User.findById(userId).select("preferences");
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user.preferences ?? {
    emailNotifications: true,
    desktopNotifications: false,
  };
}

export async function updatePreferences(
  userId: Types.ObjectId,
  preferences: UserPreferences,
) {
  const user = await User.findByIdAndUpdate(
    userId,
    { $set: { preferences } },
    { returnDocument: "after", runValidators: true },
  ).select("preferences");
  if (!user) {
    throw new ApiError(404, "User not found");
  }
  return user.preferences;
}
