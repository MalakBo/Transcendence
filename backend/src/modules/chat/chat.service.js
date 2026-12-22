import { db } from "../../prisma/db.ts";
import { areFriends } from "../friendship/friendship.service.js";

const Conversations = db.orm.public.Conversation;
const Messages = db.orm.public.Message;
const Users = db.orm.public.User;

function time(value)
{
    return value.epochMilliseconds;
}

export async function createConversationForUsers(userAId, userBId)
{
  if (userAId === userBId)
    throw new Error("cannot chat with yourself");
  const [userLowId, userHighId] =
    userAId < userBId ? [userAId, userBId] : [userBId, userAId];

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

export async function listMessages(conversationId, userId, limit = 50)
{
  if (!(await getForMember(conversationId, userId))) {
    throw new Error("forbidden");
  }

  const rows = await Messages.where({ conversationId })
    .orderBy((m) => m.createdAt.desc())
    .limit(limit)
    .all();

  return rows.reverse();
}

export async function saveMessage(conversationId, userId, content)
{
  if (!(await getForMember(conversationId, userId))) {
    throw new Error("forbidden");
  }

  if (typeof content !== "string" || !content.trim()) {
    throw new Error("empty message");
  }
  return Messages.create({
    conversationId,
    senderId: userId,
    content: content.trim(),
  });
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

      const other = await Users.where({ id: otherId })
        .select("id", "name", "role", "avatarUrl")
        .first();

      const messages = await Messages.where({ conversationId: c.id })
        .orderBy((m) => m.createdAt.desc())
        .limit(1)
        .first();

      let avatar = other?.avatarUrl;

      if (other?.role === "PROVIDER") {
        const profile = await db.orm.public.ProviderProfile
          .where({ userId: otherId })
          .first();

        avatar = profile?.logoUrl || avatar;
      }

      return {
        id: c.id,
        with: other,
        avatarUrl: avatar,
        lastMessage: messages ?? null,
        sortTime: time(messages ? messages.createdAt : c.createdAt),
      };
    })
  );

  return items
    .sort((a, b) => b.sortTime - a.sortTime)
    .map(({ sortTime, ...item }) => item);
}

export async function openConversationWith(userId, otherUserId)
{

    if (typeof otherUserId !== 'string' || otherUserId.trim().length === 0)
        throw new Error("otherUserId is required");
    const other = await db.orm.public.User.where({ id: otherUserId }).select("id").first()
    if (!other)
        throw new Error("user not found")
      if (!(await areFriends(userId, otherUserId))) 
          throw new Error("not friends");
    return createConversationForUsers(userId, otherUserId)
}