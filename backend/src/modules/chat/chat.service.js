import { db } from "../../prisma/db.ts";
import { AreTheyFriends } from "../friendship/friendship.service.js";
import { AreTheyFriends } from "../friendship/friendship.service.js";

const Conversations = db.orm.public.Conversation;
const Messages = db.orm.public.Message;
const Users = db.orm.public.User;

const time = (v) => new Date(v).getTime();

export async function createConversationForUsers(userAId, userBId)
{
  if (userAId === userBId)
    throw new Error("cannot chat with yourself");
  const [userLowId, userHighId] = userAId < userBId ? [userAId, userBId] : [userBId, userAId];

  const existing = await Conversations.where({ userLowId, userHighId }).first();
  if (existing)
    return existing;
  return Conversations.create({ userLowId, userHighId });
}

export async function getForMember(conversationId, userId)
{
  const conversation = await Conversations.where({ id: conversationId }).first();
  if (!conversation)
    return null;
  if (userId !== conversation.userHighId && userId !== conversation.userLowId)
    return null;
  return conversation;
}

export async function listMessages(conversationId, userId, limit = 50) {
  if (!(await getForMember(conversationId, userId))) {
    throw new Error("forbidden");
  }

  const safeLimit =
    Number.isInteger(limit) && limit > 0
      ? Math.min(limit, 100)
      : 50;

  const rows = await Messages.where({ conversationId })
    .orderBy((m) => m.createdAt.desc())
    .limit(safeLimit)
    .all();

  return rows.reverse();
export async function listMessages(conversationId, userId, limit = 50)
{
  if (!(await getForMember(conversationId, userId)))
    throw new Error("forbidden");

  const safeLimit =
    Number.isInteger(limit) && limit > 0
      ? Math.min(limit, 100)
      : 50;

  const rows = await Messages.where({ conversationId })
    .orderBy((m) => m.createdAt.desc())
    .limit(safeLimit)
    .all();

  return rows.reverse();
}

export async function saveMessage(conversationId, userId, content) {
  if (!(await getForMember(conversationId, userId))) {
    throw new Error("forbidden");
  }

  if (typeof content !== "string" || !content.trim()) {
    throw new Error("empty message");
  }

  if (content.length > 2000) {
    throw new Error("message too long");
  }

  return Messages.create({
    conversationId,
    senderId: userId,
    content: content.trim(),
  });
export async function saveMessage(conversationId, userId, content)
{
  if (!(await getForMember(conversationId, userId)))
    throw new Error("forbidden");

  const text = typeof content === "string" ? content.trim() : "";
  if (!text)
    throw new Error("empty message");
  if (text.length > 2000)
    throw new Error("message too long");

  return Messages.create({ conversationId, senderId: userId, content: text });
}

export async function listConversations(userId)
{
  const [asLow, asHigh] = await Promise.all([
    Conversations.where({ userLowId: userId }).all(),
    Conversations.where({ userHighId: userId }).all(),
  ]);
  const rows = [...asLow, ...asHigh];

  const items = await Promise.all(
    rows.map(async (c) => {
      const otherId = c.userLowId === userId ? c.userHighId : c.userLowId;
      const [other, last] = await Promise.all([
        Users.where({ id: otherId }).select("id", "name", "avatarUrl").first(),
        Messages.where({ conversationId: c.id })
            .orderBy((m) => m.createdAt.desc())
            .limit(1)
            .first(),
        Messages.where({ conversationId: c.id })
          .orderBy((m) => m.createdAt.desc())
          .limit(1)
          .first(),
      ]);
      const last = messages;
      return {
        id: c.id,
        with: other,
        lastMessage: last ?? null,
        sortTime: time(last ? last.createdAt : c.createdAt),
      };
    })
  );

  return items
    .sort((a, b) => b.sortTime - a.sortTime)
    .map(({ sortTime, ...item }) => item);
}

export async function openConversationWith(userId, otherUserId) {

    if (typeof otherUserId !== 'string' || otherUserId.trim().length === 0)
        throw new Error("otherUserId is required");
    const other = await db.orm.public.User.where({ id: otherUserId }).select("id").first()
    if (!other)
        throw new Error("user not found")
      if (!(await AreTheyFriends(userId, otherUserId))) 
          throw new Error("not friends");
    return createConversationForUsers(userId, otherUserId)

export async function openConversationWith(userId, otherUserId)
{
  if (typeof otherUserId !== "string" || !otherUserId.trim())
    throw new Error("otherUserId is required");

  const other = await Users.where({ id: otherUserId }).select("id").first();
  if (!other)
    throw new Error("user not found");

  if (!(await AreTheyFriends(userId, otherUserId)))
    throw new Error("not friends");

  return createConversationForUsers(userId, otherUserId);
}
