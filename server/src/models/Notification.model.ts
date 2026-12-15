import { model, Schema, type Types } from "mongoose";

export const NOTIFICATION_TYPES = [
  "TICKET_CREATED",
  "TICKET_ASSIGNED",
  "TICKET_UPDATED",
  "COMMENT_ADDED",
] as const;

export interface INotification {
  _id: Types.ObjectId;
  userId: Types.ObjectId;
  title: string;
  message: string;
  type: (typeof NOTIFICATION_TYPES)[number];
  relatedTicketId?: Types.ObjectId;
  isRead: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const notificationSchema = new Schema<INotification>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: [true, "Notification title is required"],
      trim: true,
      maxlength: [150, "Notification title must not exceed 150 characters"],
    },
    message: {
      type: String,
      required: [true, "Notification message is required"],
      trim: true,
      maxlength: [500, "Notification message must not exceed 500 characters"],
    },
    type: {
      type: String,
      enum: NOTIFICATION_TYPES,
      required: true,
    },
    relatedTicketId: {
      type: Schema.Types.ObjectId,
      ref: "Ticket",
      default: undefined,
    },
    isRead: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

notificationSchema.index({ userId: 1, isRead: 1, createdAt: -1 });

export const Notification = model<INotification>(
  "Notification",
  notificationSchema,
);
