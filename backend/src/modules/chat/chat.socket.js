import jwt from "jsonwebtoken";
import cookie from "cookie";
import { getForMember, saveMessage } from "./chat.service.js";
import { findUserById } from "../auth/auth.service.js";
import { areFriends } from "../friendship/friendship.service.js";

const messageWindows = new Map();

function tooManyMessages(userId)
{
  const now = Date.now();
  const current = messageWindows.get(userId);

  if (!current || now - current.start > 10000)
  {
    messageWindows.set(userId, { start: now, count: 1 });
    return false;
  }
  current.count++;
  return current.count > 10;
}


export function registerChat(io) {
  io.use(async (socket, next) => {
    try {
      const cookies = cookie.parse(
          socket.handshake.headers.cookie || ""
        );

      const token = cookies.jwt;
      if (!token)
          return next(new Error("unauthorized"));

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (!payload.id || !Number.isFinite(payload.exp))
          return next(new Error("unauthorized"));

      const user = await findUserById(payload.id);
      if (!user || !user.isActive)
        return next(new Error("unauthorized"));

      socket.userId = payload.id;
      socket.tokenExp = payload.exp * 1000;
      next()
    } catch (error) {
      next(new Error("unauthorized"));
    }
  });

  io.on("connection", (socket) => {
      socket.join(`user:${socket.userId}`);
      const expiryTimer = setTimeout(() => socket.disconnect(true), socket.tokenExp - Date.now());
      socket.on("disconnect", () => clearTimeout(expiryTimer));
      socket.on("conversation:join", async (conversationId) => {
          try
          {
            const isMember = await getForMember(
              conversationId,
              socket.userId
            );

            if (!isMember)
              return;

            socket.join(`conv:${conversationId}`);

          } catch (error) {
            console.error("Conversation join error:", error.message);
          }
  });

  socket.on("message:send", async (payload, ack) => {
    const reply = typeof ack === "function" ? ack : () => {};
    try {
        const { conversationId, content } = payload ?? {};
        if (Date.now() >= socket.tokenExp)
        {
          reply({ ok: false, error: "expired" });
          socket.disconnect(true);
          return;
        }
      
        if (typeof conversationId !== "string" || typeof content !== "string" || content.length > 2000)
        {
          reply({ ok: false, error: "invalid message" });
          return;
        }
        if (tooManyMessages(socket.userId))
        {
          reply({ ok: false, error: "Too many messages, slow down" });
          return;
        }
        const conversation = await getForMember(conversationId, socket.userId);
        if (!conversation)
        {
          reply({ok: false, error: "forbidden" });
          return;
        }
      
        const otherId =
          conversation.userLowId === socket.userId
            ? conversation.userHighId
            : conversation.userLowId;
      
        const [sender, friendshipStatus] = await Promise.all([
          findUserById(socket.userId),
          areFriends(socket.userId, otherId),
        ]);
      
        if (!sender || !sender.isActive)
        {
          reply({ ok: false, error: "unauthorized" });
          socket.disconnect(true);
          return;
        }
      
        if (!friendshipStatus)
        {
          reply({ ok: false, error: "not friends" });
          return;
        }
      
        const message = await saveMessage(conversationId, socket.userId, content);
      
        io.to(`user:${socket.userId}`).to(`user:${otherId}`).emit("message:new", message);
        reply({ ok: true, id: message.id });
      } catch (error) {
        console.error("message:send error:", error);
        reply({ ok: false, error: "failed" });
      }
    });
  });
}