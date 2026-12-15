import { Types } from "mongoose";

import { Notification } from "../models/Notification.model";
import { ApiError } from "../utils/ApiError";
import { createEmailProvider } from "./email.service";
import { renderNotificationEmail } from "./emailTemplates";
import { sendPushNotification } from "./push.service";
import { User } from "../models/User.model";

export async function createNotification(input: {
  userId: Types.ObjectId;
  title: string;
  message: string;
  type:
    | "TICKET_CREATED"
    | "TICKET_ASSIGNED"
    | "TICKET_UPDATED"
    | "COMMENT_ADDED";
  relatedTicketId?: Types.ObjectId;
  ticketNumber?: string;
}) {
  const notification = await Notification.create(input);

  void deliverNotification(input).catch((error: unknown) => {
    console.error("External notification delivery failed", error);
  });

  return notification;
}

async function deliverNotification(input: {
  userId: Types.ObjectId;
  title: string;
  message: string;
  type: string;
  relatedTicketId?: Types.ObjectId;
  ticketNumber?: string;
}) {
  const user = await User.findById(input.userId);
  if (!user) return;

  if (user.preferences.emailNotifications) {
    const template = renderNotificationEmail({
      title: input.title,
      message: input.message,
      ticketNumber: input.ticketNumber,
    });
    try {
      await createEmailProvider().send({
        to: user.email,
        ...template,
      });
    } catch (error) {
      console.error("Email notification delivery failed", error);
    }
  }

  await sendPushNotification(user._id.toString(), {
    title: input.title,
    message: input.message,
    relatedTicketId: input.relatedTicketId?.toString(),
  });
}

export async function listNotifications(userId: Types.ObjectId) {
  const [notifications, unreadCount] = await Promise.all([
    Notification.find({ userId })
      .sort({ createdAt: -1 })
      .limit(100),
    Notification.countDocuments({ userId, isRead: false }),
  ]);
  return { notifications, unreadCount };
}

export async function markNotificationRead(
  notificationId: string,
  userId: Types.ObjectId,
) {
  if (!Types.ObjectId.isValid(notificationId)) {
    throw new ApiError(400, "Invalid notification ID");
  }
  const notification = await Notification.findOne({
    _id: notificationId,
    userId,
  });
  if (!notification) {
    throw new ApiError(404, "Notification not found");
  }
  notification.isRead = true;
  await notification.save();
  return notification;
}

export async function markAllNotificationsRead(userId: Types.ObjectId) {
  await Notification.updateMany(
    { userId, isRead: false },
    { $set: { isRead: true } },
  );
}
