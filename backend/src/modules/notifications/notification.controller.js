import * as service from "./notification.service.js";

const fail = (res, e) =>
  res.status(e.message === "forbidden" ? 403 : 400).json({ error: e.message });

export const createNotificationController = async (req, res) => {
    try {
        res.json(await service.createNotification(req.body));
      } catch (e) {
        fail(res, e);
      }
};

export const Notifications = async (req, res)=>
{
    const page = Number(req.query.page ?? 1);
    const limit = Number(req.query.limit ?? 10);
    try {
        res.json(await service.getUserNotifications(req.user.id, page, limit));
      } catch (e) {
        fail(res, e);
      }
};

export const UnreadNotifications = async (req, res) =>
{
    try {
        res.json(await service.getUnreadNotificationsCount(req.user.id));
      } catch (e) {
        fail(res, e);
      }
};

export const markAsRead = async (req, res) =>
{
    try {
        res.json(await service.markNotificationAsRead(req.params.id, req.user.id));
      } catch (e) {
        fail(res, e);
      }
};
