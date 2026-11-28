import prisma from '../prismaClient.js';
import { AppError } from '../utils/errors.js';

export async function friendshipConditions(senderId, receiverId) {
    if (senderId === receiverId)
        throw new AppError(400, "You cannot send a friendship request to yourself");

    const sender = await prisma.user.findUnique({ where: { id: senderId } });
    const receiver = await prisma.user.findUnique({ where: { id: receiverId } });

    if (!sender || !receiver)
        throw new AppError(404, "User not found");

    const isOrganizerProvider =
        (sender.role === 'ORGANIZER' && receiver.role === 'PROVIDER') ||
        (sender.role === 'PROVIDER' && receiver.role === 'ORGANIZER');

    if (!isOrganizerProvider)
        throw new AppError(403, "Friendship is only allowed between an organizer and a provider");

    return { sender, receiver };
}

export async function AreTheyFriendsBefore(senderId, receiverId) {
    const bond = await prisma.friendship.findFirst({
        where: {
            OR: [
                { senderId, receiverId },
                { senderId: receiverId, receiverId: senderId },
            ],
        },
    });

    if (bond)
        throw new AppError(409, "A friendship or request already exists between these users");
}

export async function sendRequest(senderId, receiverId) {
    await friendshipConditions(senderId, receiverId);
    await AreTheyFriendsBefore(senderId, receiverId);

    return prisma.friendship.create({
        data: { senderId, receiverId },
    });
}

export async function listPendingRequest(userId)
{
    const sent = await prisma.friendship.findMany({
        where: { senderId: userId, status: "PENDING" },
        include: { sender: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
    });
    const received = await prisma.friendship.findMany({
        where: { receiverId: userId, status: "PENDING" },
        include: { receiver: { select: { id: true, name: true } } },
        orderBy: { createdAt: 'desc' },
    });

    return ({sent, received});
}

export async function acceptRequest(friendshipId, userId)
{
    const friendship = await prisma.friendship.findUnique({
        where: { id: friendshipId },
    });

    if (!friendship)
        throw new AppError(404, "Friendship request not fount");

    if (friendship.receiverId !== userId)
        throw new AppError(403, "Only receiver can accept this request");

    if (friendship.status !== 'PENDING')
        throw new AppError(409, "This request is no longer pending");

    return prisma.friendship.update({
        where: { id: friendshipId },
        data: {status: "ACCEPTED"},
    })
}

export async function removeFriend(friendshipId, userId)
{
    const friendship = await prisma.friendship.findUnique({
        where: { id: friendshipId },
    });

    if (!friendship)
        throw new AppError(404, "Friendship not found");

    const isParticipant =
        friendship.senderId === userId || friendship.receiverId === userId;

    if (!isParticipant)
        throw new AppError(403, "You are not part of this friendship");

    if (friendship.status !== 'ACCEPTED')
        throw new AppError(409, "Only accepted friendships can be removed");

    await prisma.friendship.delete({
        where: { id: friendshipId },
    });
}