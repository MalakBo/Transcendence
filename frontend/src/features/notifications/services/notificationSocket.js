import { socket } from "../../chat/services/chatSocket.js";

export function subscribeToNotifications(callback) {
    socket.on("notification:new", callback);

    return () => {
        socket.off("notification:new", callback);
    };
}
