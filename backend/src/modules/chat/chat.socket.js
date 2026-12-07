
import jwt from "jsonwebtoken";
import cookie from "cookie";
import { getForMember, saveMessage } from "./chat.service.js";

export function registerChat(io) {

  io.use((socket, next) => {
    try {
      const cookies = cookie.parse(
        socket.handshake.headers.cookie || ""
      );
      const token = cookies.jwt;

      if (!token) {
        return next(new Error("unauthorized"));
      }

      const payload = jwt.verify(token, process.env.JWT_SECRET);
      socket.userId = payload.id;

      next();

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
