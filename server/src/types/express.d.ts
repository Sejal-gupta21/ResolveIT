import type { Types } from "mongoose";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: Types.ObjectId;
        name: string;
        email: string;
        role: "CUSTOMER" | "AGENT" | "ADMIN";
        isActive: boolean;
      };
    }
  }
}

export {};
