import { model, Schema, type Types } from "mongoose";

export const TICKET_PRIORITIES = ["LOW", "MEDIUM", "HIGH", "URGENT"] as const;
export const TICKET_STATUSES = [
  "OPEN",
  "IN_PROGRESS",
  "WAITING_FOR_CUSTOMER",
  "RESOLVED",
  "CLOSED",
] as const;

export interface ITicket {
  _id: Types.ObjectId;
  ticketNumber: string;
  subject: string;
  description: string;
  customerId: Types.ObjectId;
  assignedTo?: Types.ObjectId;
  categoryId: Types.ObjectId;
  priority: (typeof TICKET_PRIORITIES)[number];
  status: (typeof TICKET_STATUSES)[number];
  resolvedAt?: Date;
  closedAt?: Date;
  createdAt: Date;
  updatedAt: Date;
}

const ticketSchema = new Schema<ITicket>(
  {
    ticketNumber: {
      type: String,
      required: true,
      unique: true,
      uppercase: true,
      trim: true,
      match: [/^RES-\d{4,}$/, "Ticket number format is invalid"],
    },
    subject: {
      type: String,
      required: [true, "Subject is required"],
      trim: true,
      minlength: [5, "Subject must be at least 5 characters"],
      maxlength: [200, "Subject must not exceed 200 characters"],
    },
    description: {
      type: String,
      required: [true, "Description is required"],
      trim: true,
      minlength: [10, "Description must be at least 10 characters"],
      maxlength: [5000, "Description must not exceed 5000 characters"],
    },
    customerId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: "User",
      default: undefined,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    priority: {
      type: String,
      enum: TICKET_PRIORITIES,
      default: "MEDIUM",
      required: true,
    },
    status: {
      type: String,
      enum: TICKET_STATUSES,
      default: "OPEN",
      required: true,
    },
    resolvedAt: {
      type: Date,
      default: undefined,
    },
    closedAt: {
      type: Date,
      default: undefined,
    },
  },
  { timestamps: true },
);

ticketSchema.index({ customerId: 1, status: 1, createdAt: -1 });
ticketSchema.index({ assignedTo: 1, status: 1, createdAt: -1 });
ticketSchema.index({ categoryId: 1, status: 1, createdAt: -1 });
ticketSchema.index({ status: 1, priority: 1, createdAt: -1 });
ticketSchema.index({ priority: 1, createdAt: -1 });

export const Ticket = model<ITicket>("Ticket", ticketSchema);
