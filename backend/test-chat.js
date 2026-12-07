import { io } from "socket.io-client";
const socket = io("http://localhost:3000");

socket.on("connect", () => {
  socket.emit("join booking", { bookingId: "PUT-A-BOOKING-UUID-HERE" });
});
socket.on("chat history", (h) => {
  console.log("history", h);
  socket.emit("chat message", { conversationId: h.conversationId, content: "hello" });
});
socket.on("chat message", (m) => console.log("message", m));