import { db } from "../../prisma/db.ts";
import { getUserFriend } from "../friendship/friendship.service.js";
import { emitNotification } from "./notification.socket.js";

export async function createNotification(data) {
    if (
        !data?.recipientId ||
        !data?.actorId ||
        !data?.action ||
        !data?.entityType ||
        !data?.entityId ||
        !data?.message
    ) {
        throw new Error("Notification data is incomplete");
    }

    return db.orm.public.Notification.create({
        recipientId: data.recipientId,
        actorId: data.actorId,
        action: data.action,
        entityType: data.entityType,
        entityId: data.entityId,
        message: data.message,
    });
}

export async function getUserNotifications(userId, page = 1, limit = 10) {
    if (!userId)
        throw new Error("User ID is required");

    if (!Number.isInteger(page) || page < 1)
        throw new Error("Invalid page number");

    if (!Number.isInteger(limit) || limit < 1 || limit > 100)
        throw new Error("Invalid limit");

    const skip = (page - 1) * limit;

    const notifications = await db.orm.public.Notification
        .where({ recipientId: userId })
        .orderBy((n) => n.createdAt.desc())
        .offset(skip)
        .limit(limit)
        .all();

    return notifications;
}

export async function getUnreadNotificationsCount(userId) {
    if (!userId)
        throw new Error("User ID is required");

    const result = await db.orm.public.Notification
        .where({
            recipientId: userId,
            isRead: false
        })
        .aggregate((agg) => ({
            count: agg.count()
        }));

    return result.count;
}

export async function markNotificationAsRead(notificationId, userId) {
  const found = await db.orm.public.Notification
    .where({ id: notificationId, recipientId: userId })
    .first();
  if (!found) {
    const error = new Error("Notification not found");
    error.statusCode = 404;
    throw error;
  }
  return db.orm.public.Notification
    .where({ id: notificationId })
    .update({ isRead: true });
}

export async function notifyFriends(actorId, action, entityType, entityId, message)
{
  try {
    const friends = await getUserFriend(actorId);

    for (const friend of friends) {
      const notification = await createNotification({
        recipientId: friend.id,
        actorId,
        action,
        entityType,
        entityId,
        message,
      });
      emitNotification(notification);
    }
  } catch (e) {
    console.error("notifyFriends failed:", e.message);
  }
}

export async function notifyUser(actorId, recipientId, action, entityType, entityId, message)
{
    if (!recipientId || actorId === recipientId)
      return;
    try {
      const notification = await createNotification({
        recipientId,
        actorId,
        action,
        entityType,
        entityId,
        message,
      });
      emitNotification(notification);
    } catch (e) {
      console.error("notifyUser failed:", e.message);
    }
}