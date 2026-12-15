import { User, type PushSubscription } from "../models/User.model";

interface PushPayload {
  title: string;
  message: string;
  relatedTicketId?: string;
}

export function getVapidPublicKey(): string | undefined {
  return process.env.VAPID_PUBLIC_KEY;
}

export async function subscribeUser(
  userId: string,
  subscription: PushSubscription,
  userAgent?: string,
) {
  const user = await User.findById(userId);
  if (!user) return null;

  const existing = user.pushSubscriptions.findIndex(
    (item) => item.endpoint === subscription.endpoint,
  );
  if (existing >= 0) {
    user.pushSubscriptions.splice(existing, 1);
  }
  if (user.pushSubscriptions.length >= 10) {
    user.pushSubscriptions.shift();
  }
  user.pushSubscriptions.push({
    ...subscription,
    createdAt: new Date(),
    userAgent,
  });
  await user.save();
  return user.pushSubscriptions;
}

export async function unsubscribeUser(userId: string, endpoint: string) {
  await User.findByIdAndUpdate(
    userId,
    { $pull: { pushSubscriptions: { endpoint } } },
  );
}

export async function sendPushNotification(
  userId: string,
  payload: PushPayload,
) {
  if (
    !process.env.VAPID_PUBLIC_KEY ||
    !process.env.VAPID_PRIVATE_KEY ||
    !process.env.VAPID_SUBJECT
  ) {
    return;
  }

  const user = await User.findById(userId);
  if (
    !user ||
    !user.preferences.desktopNotifications ||
    user.pushSubscriptions.length === 0
  ) {
    return;
  }

  const webPush = await import("web-push");
  webPush.default.setVapidDetails(
    process.env.VAPID_SUBJECT,
    process.env.VAPID_PUBLIC_KEY,
    process.env.VAPID_PRIVATE_KEY,
  );

  const body = JSON.stringify({
    title: payload.title,
    body: payload.message,
    data: payload.relatedTicketId
      ? { url: `/tickets/${payload.relatedTicketId}` }
      : { url: "/notifications" },
  });

  const expiredEndpoints: string[] = [];
  await Promise.all(
    user.pushSubscriptions.map(async (subscription) => {
      const webPushSubscription = {
        endpoint: subscription.endpoint,
        expirationTime: subscription.expirationTime ?? null,
        keys: subscription.keys,
      };
      try {
        await webPush.default.sendNotification(webPushSubscription, body);
      } catch (error) {
        const statusCode =
          typeof error === "object" &&
          error &&
          "statusCode" in error
            ? Number(error.statusCode)
            : undefined;
        if (statusCode === 404 || statusCode === 410) {
          expiredEndpoints.push(subscription.endpoint);
        } else {
          console.error("Web Push delivery failed", error);
        }
      }
    }),
  );

  if (expiredEndpoints.length > 0) {
    await User.findByIdAndUpdate(userId, {
      $pull: {
        pushSubscriptions: { endpoint: { $in: expiredEndpoints } },
      },
    });
  }
}
