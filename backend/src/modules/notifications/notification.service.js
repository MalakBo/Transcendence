import { db } from "../../prisma/db.ts";

export async function createNotification(data)
{
    if (!data.recipientId || !data.actorId || !data.action
            || !data.entityType || !data.entityId || !data.message)
        throw new Error("Notification data is incomplete");
    const recipient = await db.orm.user.findUnique({where: {id: data.recipientId}, select: {id: true}});
    if (!recipient) {
        throw new Error("Recipient user not found");
    }
    const newNotification = await db.orm.notification.create({
        data: {
            recipientId: data.recipientId,
            actorId: data.actorId,
            action: data.action,
            entityType: data.entityType,
            entityId: data.entityId,
            message: data.message
        }
    });
    return newNotification;
}

export async function  getUserNotifications(userId, page, limit)
{
    if (!userId)
        throw new Error("User ID is required");

    if (!Number.isInteger(page) || page < 1)
        throw new Error("Invalid page number");

    if (!Number.isInteger(limit) || limit < 1 || limit > 100)
        throw new Error("Invalid limit");
    const skip = (page - 1) * limit;
    const user = await db.orm.user.findUnique({where: {id: userId}, select: {id: true}});
    if (!user) {
        throw new Error("Recipient user not found");
    }
    const notification = await db.orm.notification.findMany({where:{recipientId : userId}, orderBy: {createdAt:'desc',},skip: skip, take: limit});
    return notification;
}

export async function getUnreadNotificationsCount(userId) {
    if (!userId)
        throw new Error("User ID is required");

    const count = await db.orm.notification.count({
        where: {
            recipientId: userId,
            isRead: false
        }
    });

    return count;
}


export async function markNotificationAsRead(notificationId, userId)
{
    if (!notificationId || !userId) {
        throw new Error("Notification ID and User ID are required");
    }
    const notification = await db.orm.notification.findFirst({where:{id: notificationId, recipientId: userId}});
    if (!notification) {
        throw new Error("Notification not found");
    }
    const updatedNotification = await db.orm.notification.update({
    where: {
      id: notificationId,
    },
    data: {
      isRead: true,
    },
  });

  return updatedNotification;
}
