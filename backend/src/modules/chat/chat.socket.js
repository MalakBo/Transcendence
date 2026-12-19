import jwt from "jsonwebtoken";
import cookie from "cookie";
import { getForMember, saveMessage } from "./chat.service.js";
import { findUserById } from "../auth/auth.service.js";
 import { AreTheyFriends } from "../friendship/friendship.service.js";
import { findUserById } from "../auth/auth.service.js";
 import { AreTheyFriends } from "../friendship/friendship.service.js";

export function registerChat(io) 
{
  io.use(async (socket, next) => {
  try {
    const cookies = cookie.parse(
        socket.handshake.headers.cookie || ""
      );
      const token = cookies.jwt;
      
      if (!token) {
        return next(new Error("unauthorized"));
      }
      const payload = jwt.verify(token, process.env.JWT_SECRET);
      if (!payload.id || !Number.isFinite(payload.exp)) {
        return next(new Error("unauthorized"));
      }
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

    console.log("Authenticated user connected:", socket.userId);

    socket.on("disconnect", () => {
      console.log("User disconnected:", socket.userId);
    });

    socket.on("conversation:join", async (conversationId) => {
      try {
        const isMember = await getForMember(conversationId, socket.userId);
        if (!isMember)
          return;
        socket.join(`conv:${conversationId}`);
      } catch (error) {
        console.error("Conversation join error:", error.message);
      }
    });

      socket.on("message:send", async ({ conversationId, content } = {}, ack) => {
      const reply = typeof ack === "function" ? ack : () => {};

      try {
        if (Date.now() >= socket.tokenExp) {
          reply({ ok: false, error: "expired" });
          socket.disconnect(true);
          return;
        }

        const conversation = await getForMember(conversationId, socket.userId);
        if (!conversation) {
          reply({ ok: false, error: "forbidden" });
          return;
        }

        const otherId =
          conversation.userLowId === socket.userId
            ? conversation.userHighId
            : conversation.userLowId;

        const [sender, areFriends] = await Promise.all([
          findUserById(socket.userId),
          AreTheyFriends(socket.userId, otherId),
        ]);

        if (!sender || !sender.isActive) {
          reply({ ok: false, error: "unauthorized" });
          socket.disconnect(true);
          return;
        }

        if (!areFriends) {
          reply({ ok: false, error: "not friends" });
          return;
        }

        const message = await saveMessage(conversationId, socket.userId, content);
        const [sender, areFriends] = await Promise.all([
          findUserById(socket.userId),
          AreTheyFriends(socket.userId, otherId),
        ]);

        if (!sender || !sender.isActive) {
          reply({ ok: false, error: "unauthorized" });
          socket.disconnect(true);
          return;
        }

        if (!areFriends) {
          reply({ ok: false, error: "not friends" });
          return;
        }

        const message = await saveMessage(conversationId, socket.userId, content);

        io.to(`conv:${conversationId}`).emit("message:new", message);
        reply({ ok: true, id: message.id });
        reply({ ok: true, id: message.id });
      } catch (error) {
        console.error("message:send error:", error);
        reply({ ok: false, error: "failed" });
        console.error("message:send error:", error);
        reply({ ok: false, error: "failed" });
      }
    });
  });
}
