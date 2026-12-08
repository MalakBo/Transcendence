import { getUserFriend } from "../friendship/friendship.service.js";
import { userConnected, userDisconnected } from "./presence.service.js";

async function announce(io, userId, online)
{
    try {
        const friends = await getUserFriend(userId);

        for (const friend of friends) {
            io.to(`user:${friend.id}`).emit("presence:update", { userId, online });
        }
    } catch (e) {
        console.error("presence announce failed:", e.message);
    }
}

import { getUserFriend } from "../friendship/friendship.service.js";
import { userConnected, userDisconnected } from "./presence.service.js";

async function announce(io, userId, online)
{
    try {
        const friends = await getUserFriend(userId);

        for (const friend of friends) {
            io.to(`user:${friend.id}`).emit("presence:update", { userId, online });
        }
    } catch (e) {
        console.error("presence announce failed:", e.message);
    }
}

export function registerPresence(io)
{
    io.on("connection", (socket) => {
        if (!socket.userId) return;

        const cameOnline = userConnected(socket.userId, socket.id);
        if (cameOnline)
            announce(io, socket.userId, true);

        socket.on("disconnect", () => {
            userDisconnected(socket.userId, socket.id, () => {
                announce(io, socket.userId, false);
            });
        });
    });
}
