import * as service from "./notification.service.js";

const fail = (res, e) => {
    const statusCode = e.statusCode || 500;

    return res.status(statusCode).json({
        error: e.message || "Internal server error"
    });
};

export const createNotificationController = async (req, res) => {
    try {
        const notification = await service.createNotification(req.body);
        return res.status(201).json(notification);
    } catch (e) {
        return fail(res, e);
    }
};

export const Notifications = async (req, res) => {
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    if (!Number.isInteger(page) || page < 1 || page > 10000 ||
    !Number.isInteger(limit) || limit < 1 || limit > 100)
        return res.status(400).json({ error: "Invalid page or limit" });

    try {
        const notifications = await service.getUserNotifications(
            req.user.id,
            page,
            limit
        );

        return res.status(200).json(notifications);
    } catch (e) {
        return fail(res, e);
    }
};

    export const UnreadNotifications = async (req, res) => {
        try {
            const count = await service.getUnreadNotificationsCount(req.user.id);
            return res.status(200).json({ count });
        } catch (e) {
            return fail(res, e);
        }
    };

export const markAsRead = async (req, res) => {
    try {
        const notification = await service.markNotificationAsRead(
            req.params.id,
            req.user.id
        );

        return res.status(200).json(notification);
    } catch (e) {
        return fail(res, e);
    }
};