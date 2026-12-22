import { getUserFriends } from "../friendship/friendship.service.js";
import { userConnected, userDisconnected } from "./presence.service.js";
let ioInstance = null;

async function announce(io, userId, online)
{
    console.log("presence:", userId, online);
    try {
        const friends = await getUserFriends(userId);

        for (const friend of friends) {
            io.to(`user:${friend.id}`).emit("presence:update", { userId, online });
        }
    } catch (e) {
        console.error("presence announce failed:", e.message);
    }
}

export function registerPresence(io)
{
    ioInstance = io;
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

export function announceFriendshipAccepted(userAId, userBId)
{
    if (!ioInstance)
        return;
    ioInstance.to(`user:${userAId}`).emit("presence:refresh");
    ioInstance.to(`user:${userBId}`).emit("presence:refresh");
}