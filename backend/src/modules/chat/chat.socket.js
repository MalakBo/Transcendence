import jwt from "jsonwebtoken";
import cookie from "cookie";
import { getForMember, saveMessage } from "./chat.service.js";
import { findUserById } from "../auth/auth.service.js";

export function registerChat(io) {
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
        const isMember = await getForMember(
          conversationId,
          socket.userId
        );

        if (!isMember) return;

        socket.join(`conv:${conversationId}`);

      } catch (error) {
        console.error("Conversation join error:", error.message);
      }
    });

    socket.on("message:send", async ({ conversationId, content } = {}) => {
      try {
        const isMember = await getForMember(
          conversationId,
          socket.userId
        );

        if (!isMember) return;

        const message = await saveMessage(
          conversationId,
          socket.userId,
          content
        );

        io.to(`conv:${conversationId}`).emit("message:new", message);

      } catch (error) {
        console.error("Message sending error:", error.message);
      }
    });

  });
}
