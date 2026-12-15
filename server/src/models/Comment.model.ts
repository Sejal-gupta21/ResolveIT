import { model, Schema, type Types } from "mongoose";

export interface IComment {
  _id: Types.ObjectId;
  ticketId: Types.ObjectId;
  authorId: Types.ObjectId;
  message: string;
  isInternal: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const commentSchema = new Schema<IComment>(
  {
    ticketId: {
      type: Schema.Types.ObjectId,
      ref: "Ticket",
      required: true,
    },
    authorId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    message: {
      type: String,
      required: [true, "Comment message is required"],
      trim: true,
      minlength: [1, "Comment message cannot be empty"],
      maxlength: [5000, "Comment message must not exceed 5000 characters"],
    },
    isInternal: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

commentSchema.index({ ticketId: 1, createdAt: -1 });
commentSchema.index({ ticketId: 1, isInternal: 1, createdAt: -1 });

export const Comment = model<IComment>("Comment", commentSchema);
