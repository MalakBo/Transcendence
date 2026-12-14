import * as service from "./chat.service.js";

const fail = (res, e) =>
  res.status(e.message === "forbidden" ? 403 : 400).json({ error: e.message });

const fail_friends = (res, e) =>
  res.status(["forbidden", "not friends"].includes(e.message) ? 403 : 400).json({ error: e.message });

export const list = async (req, res) => {
  try {
    res.json(await service.listConversations(req.user.id));
    }
  catch (e) {
    fail(res, e);
    }
};

export const messages = async (req, res) => {
  try {
    const limit = Number(req.query.limit) || 50;

    res.json(
      await service.listMessages(req.params.id, req.user.id, limit)
    );
  } catch (e) {
    fail(res, e);
  }
};

export const open = async (req, res) => {
  try {
    res.json(await service.openConversationWith(req.user.id, req.body.otherUserId));
  } catch (e) {
    fail_friends(res, e);
  }
};