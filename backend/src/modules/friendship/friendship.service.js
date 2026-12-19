import { and, or} from "@prisma/orm-postgres/orm-client";
import { db } from "../../prisma/db.ts";
import { notifyUser } from "../notifications/notification.service.js";

export async function findUser(userId)
{
    return await db.orm.public.User.where({ id: userId }).first();
}

export async function photoOf(user)
{
    if (user.role !== "PROVIDER")
        return user.avatarUrl ?? null;

    const profile = await db.orm.public.ProviderProfile
        .where({ userId: user.id })
        .select("logoUrl")
        .first();
    return profile?.logoUrl ?? user.avatarUrl ?? null;
}

export async function findFriendship(friendshipId)
{
    const rows = await db.orm.public.Friendship
        .where({ id: friendshipId })
        .all();

    return rows[0] ?? null;
}

export function canBeFriends(sender, receiver)
{
    const isOrganizerProvider =
        (sender.role === 'ORGANIZER' && receiver.role === 'PROVIDER') ||
        (sender.role === 'PROVIDER' && receiver.role === 'ORGANIZER');

    if (!isOrganizerProvider)
        return false;
    return true;
}

export async function findFriendshipBetween(userA, userB)
{
    return await db.orm.public.Friendship
        .where((friendship) => or(
            and(
                friendship.senderId.eq(userA),
                friendship.receiverId.eq(userB)
            ),
            and(
                friendship.senderId.eq(userB),
                friendship.receiverId.eq(userA)
            )
        ))
        .first();
}

export async function AreTheyFriendsBefore(senderId, receiverId)
{
    return (await findFriendshipBetween(senderId, receiverId)) !== null;
}

export async function AreTheyFriends(userA, userB)
{
    const friendship = await findFriendshipBetween(userA, userB);
    return friendship?.status === "ACCEPTED";
}

export async function getUserFriend(userId)
{
    const friendships = await db.orm.public.Friendship
        .where({ status: "ACCEPTED" })
        .where((friendship) => or(
            friendship.senderId.eq(userId),
            friendship.receiverId.eq(userId)
        ))
        .all();

    const friends = [];
    for (const friendship of friendships) {
        let friendId;

        if (friendship.senderId === userId) {
            friendId = friendship.receiverId;
        } else {
            friendId = friendship.senderId;
        }

        const friend = await db.orm.public.User
            .where({ id: friendId })
            .first();

        if (friend) {
            friends.push({
                id: friend.id,
                name: friend.name,
                email: friend.email,
                avatarUrl: await photoOf(friend)
            });
        }
    }
    return friends;
}

export async function sendRequest(senderId, receiverId)
{
    const request = await db.orm.public.Friendship.create({
        senderId: senderId,
        receiverId: receiverId,
    });
    //send request notification
    const sender = await findUser(senderId);
    await notifyUser(
        senderId, receiverId, "CREATED", "FRIENDSHIP", request.id,
        `${sender.name} sent you a friend request`
    );
    return request;
}

export async function listSentRequests(userId)
{
    const sent = await db.orm.public.Friendship
        .where({ senderId: userId })
        .where({ status: "PENDING" })
        .include("sender", (sender) => sender.select("id", "name"))
        .orderBy((friendship) => friendship.createdAt.desc())
        .all();

    return sent;
}

export async function listReceivedRequests(userId)
{
    const requests = await db.orm.public.Friendship
        .where({ receiverId: userId })
        .where({ status: "PENDING" })
        .include("sender", (sender) => sender.select("id", "name", "avatarUrl", "role"))
        .orderBy((friendship) => friendship.createdAt.desc())
        .all();

    const result = [];
    for (const request of requests) {
        const sender = { ...request.sender, avatarUrl: await photoOf(request.sender) };
        result.push({ ...request, sender });
    }
    return result;
}

export async function acceptRequest(friendshipId)
{
    const friendship = await db.orm.public.Friendship
        .where({ id: friendshipId })
        .update({ status: "ACCEPTED" });

    //send notification
    const accepter = await findUser(friendship.receiverId);
    await notifyUser(
        friendship.receiverId, friendship.senderId, "UPDATED", "FRIENDSHIP", friendship.id,
        `${accepter.name} accepted your friend request`
    );
    return friendship;
}

export async function removeFriend(friendshipId)
{
    await db.orm.public.Friendship
        .where({ id: friendshipId })
        .delete();
}