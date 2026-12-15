import { model, Schema, type Types } from "mongoose";

export const ACTIVITY_ACTIONS = [
  "TICKET_CREATED",
  "ASSIGNED",
  "UNASSIGNED",
  "STATUS_CHANGED",
  "PRIORITY_CHANGED",
  "CATEGORY_CHANGED",
  "COMMENT_ADDED",
] as const;

export interface IActivity {
  _id: Types.ObjectId;
  ticketId: Types.ObjectId;
  performedBy: Types.ObjectId;
  action: (typeof ACTIVITY_ACTIONS)[number];
  oldValue?: string;
  newValue?: string;
  description: string;
  createdAt: Date;
  updatedAt: Date;
}

const activitySchema = new Schema<IActivity>(
  {
    ticketId: {
      type: Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
    },
    performedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    action: {
      type: String,
      enum: ACTIVITY_ACTIONS,
      required: true,
    },
    oldValue: {
      type: String,
      trim: true,
      default: undefined,
    },
    newValue: {
      type: String,
      trim: true,
      default: undefined,
    },
    description: {
      type: String,
      required: [true, "Activity description is required"],
      trim: true,
      maxlength: [500, "Activity description must not exceed 500 characters"],
    },
  },
  { timestamps: true },
);

activitySchema.index({ ticketId: 1, createdAt: -1 });

export const Activity = model<IActivity>("Activity", activitySchema);
