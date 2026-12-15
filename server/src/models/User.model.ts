import { model, Schema, type Types } from "mongoose";

export const USER_ROLES = ["CUSTOMER", "AGENT", "ADMIN"] as const;

export interface UserPreferences {
  emailNotifications: boolean;
  desktopNotifications: boolean;
}

export interface PushSubscription {
  endpoint: string;
  expirationTime?: number;
  keys: {
    p256dh: string;
    auth: string;
  };
  createdAt: Date;
  userAgent?: string;
}

export interface IUser {
  _id: Types.ObjectId;
  name: string;
  email: string;
  passwordHash: string;
  role: "CUSTOMER" | "AGENT" | "ADMIN";
  avatarUrl?: string;
  isActive: boolean;
  preferences: UserPreferences;
  pushSubscriptions: PushSubscription[];
  createdAt: Date;
  updatedAt: Date;
}

const userSchema = new Schema<IUser>(
  {
    name: {
      type: String,
      required: [true, "Name is required"],
      trim: true,
      minlength: [2, "Name must be at least 2 characters"],
      maxlength: [100, "Name must not exceed 100 characters"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email is invalid"],
    },
    passwordHash: {
      type: String,
      required: [true, "Password hash is required"],
      select: false,
    },
    role: {
      type: String,
      enum: USER_ROLES,
      default: "CUSTOMER",
      required: true,
    },
    avatarUrl: {
      type: String,
      trim: true,
      default: undefined,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    preferences: {
      emailNotifications: {
        type: Boolean,
        default: true,
      },
      desktopNotifications: {
        type: Boolean,
        default: false,
      },
      _id: false,
    },
    pushSubscriptions: {
      type: [
        {
          endpoint: { type: String, required: true, trim: true, maxlength: 2048 },
          expirationTime: { type: Number, default: undefined },
          keys: {
            p256dh: { type: String, required: true },
            auth: { type: String, required: true },
            _id: false,
          },
          createdAt: { type: Date, default: Date.now },
          userAgent: { type: String, trim: true, maxlength: 500, default: undefined },
          _id: false,
        },
      ],
      default: [],
      validate: {
        validator: (subscriptions: unknown[]) => subscriptions.length <= 10,
        message: "A user can have at most 10 push subscriptions",
      },
    },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_document, returnedObject) => {
        const safeObject = returnedObject as Record<string, unknown>;
        delete safeObject.passwordHash;
        delete safeObject.__v;
        return safeObject;
      },
    },
  },
);

export const User = model<IUser>("User", userSchema);
