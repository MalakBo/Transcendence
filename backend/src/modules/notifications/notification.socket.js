import { socket } from "../../chat/services/chatSocket.js";

export function subscribeToNotifications(onNew, onReconnect)
{
    socket.on("notification:new", onNew);
    if (onReconnect)
        socket.on("connect", onReconnect);

    return () => {
        socket.off("notification:new", onNew);
        if (onReconnect)
            socket.off("connect", onReconnect);
    };
}