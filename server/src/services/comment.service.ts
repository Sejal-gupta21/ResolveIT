import { Types } from "mongoose";

import { Activity } from "../models/Activity.model";
import { Comment } from "../models/Comment.model";
import { ApiError } from "../utils/ApiError";
import { findAccessibleTicket } from "./ticket.service";
import { createNotification } from "./notification.service";

interface AuthenticatedUser {
  id: Types.ObjectId;
  role: "CUSTOMER" | "AGENT" | "ADMIN";
}

export async function createComment(
  ticketId: string,
  user: AuthenticatedUser,
  input: { message: string; isInternal?: boolean },
) {
  const ticket = await findAccessibleTicket(ticketId, user);

  if (user.role === "CUSTOMER") {
    if (input.isInternal) {
      throw new ApiError(403, "Customers cannot create internal comments");
    }
  }

  const comment = await Comment.create({
    ticketId: ticket._id,
    authorId: user.id,
    message: input.message,
    isInternal: user.role === "CUSTOMER" ? false : Boolean(input.isInternal),
  });

  await Activity.create({
    ticketId: ticket._id,
    performedBy: user.id,
    action: "COMMENT_ADDED",
    description: comment.isInternal
      ? "An internal comment was added"
      : "A comment was added",
  });

  const recipients = new Set<string>();
  recipients.add(ticket.customerId.toString());
  if (ticket.assignedTo) recipients.add(ticket.assignedTo.toString());
  recipients.delete(user.id.toString());

  for (const recipientId of recipients) {
    await createNotification({
      userId: new Types.ObjectId(recipientId),
      title: "New ticket comment",
      message: `${ticket.ticketNumber} has a new ${comment.isInternal ? "internal " : ""}comment`,
      type: "COMMENT_ADDED",
      relatedTicketId: ticket._id,
      ticketNumber: ticket.ticketNumber,
    });
  }

  return comment;
}

export async function listComments(
  ticketId: string,
  user: AuthenticatedUser,
) {
  const ticket = await findAccessibleTicket(ticketId, user);
  const filter: Record<string, unknown> = { ticketId: ticket._id };

  if (user.role === "CUSTOMER") {
    filter.isInternal = false;
  }

  return Comment.find(filter)
    .sort({ createdAt: 1 })
    .populate("authorId", "name email role");
}

export async function listActivities(
  ticketId: string,
  user: AuthenticatedUser,
) {
  const ticket = await findAccessibleTicket(ticketId, user);
  const activities = await Activity.find({ ticketId: ticket._id })
    .sort({ createdAt: -1 })
    .populate("performedBy", "name role");

  if (user.role === "CUSTOMER") {
    return activities.map((activity) => ({
      _id: activity._id,
      action: activity.action,
      description: activity.description,
      createdAt: activity.createdAt,
    }));
  }

  return activities;
}
