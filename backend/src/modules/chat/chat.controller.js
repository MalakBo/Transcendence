import * as service from "./chat.service.js";

const fail = (res, e) => {
  if (e.message === "forbidden") {
    return res.status(403).json({ error: e.message });
  }
  return res.status(400).json({ error: e.message });
};

const fail_friends = (res, e) => {
  let status = 400;

  if (e.message === "forbidden" || e.message === "not friends") {
    status = 403;
  }

  return res.status(status).json({ error: e.message });
};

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