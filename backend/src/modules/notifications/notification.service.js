import { db } from "../../prisma/db.ts";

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
    const validActions = ["CREATED", "UPDATED", "DELETED"];
    if (!validActions.includes(data.action)) {
        throw new Error("Invalid notification action");
    }
    const plan = db.sql.public.Notification
        .insert([{
            recipientId: data.recipientId,
            actorId: data.actorId,
            action: data.action,
            entityType: data.entityType,
            entityId: data.entityId,
            message: data.message
        }])
        .returning("*")
        .build();

    const [notification] = await db.runtime().query(plan);
    return notification;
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

