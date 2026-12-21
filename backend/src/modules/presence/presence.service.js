import { getUserFriends } from "../friendship/friendship.service.js";

const socketsByUser = new Map();
const offlineTimers = new Map();

export function userConnected(userId, socketId)
{
    const timer = offlineTimers.get(userId);
    if (timer) {
      clearTimeout(timer);
      offlineTimers.delete(userId);
    }
    let userSockets = socketsByUser.get(userId);
    if (!userSockets) {
      userSockets = new Set();
      socketsByUser.set(userId, userSockets);
    }
    const wasOffline = userSockets.size === 0 && !timer;
    userSockets.add(socketId);
    return wasOffline;
}

export function userDisconnected(userId, socketId, onOffline)
{
    const user = socketsByUser.get(userId);

    if (!user)
        return;
    user.delete(socketId);
    if (user.size > 0)
        return;
    clearTimeout(offlineTimers.get(userId));
    const timer = setTimeout(() =>   {
        const currentSockets = socketsByUser.get(userId);

        if (currentSockets && currentSockets.size > 0)
            return;
        socketsByUser.delete(userId);
        offlineTimers.delete(userId);
        onOffline();
    }, 5000);
    offlineTimers.set(userId, timer);
}

export function isOnline(userId)
{
  return socketsByUser.has(userId);
}

export async function getOnlineFriendIds(userId)
{
    const friends = await getUserFriends(userId);

    return friends
        .filter((friend) => isOnline(friend.id))
        .map((friend) => friend.id);
}
