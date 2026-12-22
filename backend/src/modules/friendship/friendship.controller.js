import * as friendshipService from "./friendship.service.js";
import { announceFriendshipAccepted } from "../presence/presence.socket.js";

const sendSuccess = (res, status, data) =>
    res.status(status).json({ status: "success", data });

const sendError = (res, status, message) =>
    res.status(status).json({ status: "error", message });

const serverError = (res, error) =>
{
    console.error(error);
    return sendError(res, 500, "Internal server error");
};

export async function sendRequest(req, res)
{
    try
    {
        const senderId = req.user.id;
        const { receiverId } = req.body;

        if (!receiverId)
            return sendError(res, 400, "receiverId is required");

        if (senderId === receiverId)
            return sendError(res, 400, "You cannot be friends with yourself");

        const sender = await friendshipService.findUserById(senderId);
        const receiver = await friendshipService.findUserById(receiverId);

        if (!sender || !receiver)
            return sendError(res, 404, "User not found");

        if (!friendshipService.canUsersBeFriends(sender, receiver))
            return sendError(res, 403, "Friendship is only allowed between an organizer and a provider");

        if (await friendshipService.relationshipExists(senderId, receiverId))
            return sendError(res, 409, "A friendship already exists");

        const request = await friendshipService.sendRequest(senderId, receiverId);
        return sendSuccess(res, 201, { request });
    }
    catch (error)
    {
        return serverError(res, error);
    }
}

export async function listReceivedRequests(req, res)
{
    try
    {
        const receivedRequests = await friendshipService.listReceivedRequests(req.user.id);
        return sendSuccess(res, 200, { receivedRequests });
    }
    catch (error)
    {
        console.error("listReceivedRequests failed:", error);
        return serverError(res, error);
    }
}

export async function listSentRequests(req, res)
{
    try
    {
        const sentRequests = await friendshipService.listSentRequests(req.user.id);
        return sendSuccess(res, 200, { sentRequests });
    }
    catch (error)
    {
        return serverError(res, error);
    }
}

export async function acceptRequest(req, res)
{
    try
    {
        const friendship = await friendshipService.findFriendshipById(req.params.id);

        if (!friendship)
            return sendError(res, 404, "Friendship request not found");

        if (friendship.receiverId !== req.user.id)
            return sendError(res, 403, "Only the receiver can accept this request");

        if (friendship.status !== "PENDING")
            return sendError(res, 409, "This request is no longer pending");

        const requests = await friendshipService.acceptRequest(friendship.id);
        announceFriendshipAccepted(friendship.senderId, friendship.receiverId);
        return sendSuccess(res, 200, { requests });
    }
    catch (error)
    {
        return serverError(res, error);
    }
}

export async function listFriends(req, res)
{
    try
    {
        const userId = req.user.id;

        const friends = await friendshipService.getUserFriends(userId);

        return res.status(200).json({
            friends: friends.map(friend => ({
                id: friend.id,
                name: friend.name,
                email: friend.email,
                avatarUrl: friend.avatarUrl
            }))
        });
    }
    catch (error)
    {
        console.error("LIST FRIENDS ERROR:", error);
        serverError(res, error);
    }
}

export async function declineRequest(req, res)
{
    try
    {
        const friendship = await friendshipService.findFriendshipById(req.params.id);

        if (!friendship)
            return sendError(res, 404, "Request not found");
        if (friendship.receiverId !== req.user.id || friendship.status !== "PENDING")
            return sendError(res, 403, "You cannot decline this request");

        await friendshipService.removeFriend(friendship.id);
        return sendSuccess(res, 200, {});
    }
    catch(error)
    {
        return serverError(res, error);
    }
}

export async function removeFriend(req, res)
{
    try
    {
        const friendship = await friendshipService.findRelationshipBetween(req.user?.id, req.params.userId);

        if (!friendship)
            return sendError(res, 404, "Friendship not found");

        if (req.user.id !== friendship.senderId && req.user.id !== friendship.receiverId)
            return sendError(res, 403, "You are not part of this friendship");

        if (friendship.status !== "ACCEPTED")
            return sendError(res, 409, "Only accepted friendships can be removed");

        await friendshipService.removeFriend(friendship.id);
        return sendSuccess(res, 200, { message: "Friend removed successfully" });
    }
    catch (error)
    {
        return serverError(res, error);
    }
}

export async function getRelationship(req, res)
{
    try
    {
        if (req.params.userId === req.user.id)
            return sendError(res, 400, "That is your own profile");

        const friendship = await friendshipService.findRelationshipBetween(req.user.id, req.params.userId);

        if (!friendship)
            return sendSuccess(res, 200, { friendship: null });

        const sender = await friendshipService.findUserById(friendship.senderId);
        const receiver = await friendshipService.findUserById(friendship.receiverId);

        return sendSuccess(res, 200, {
            friendship: {
                id: friendship.id,
                status: friendship.status,
                sentByMe: friendship.senderId === req.user.id,
                sender: { id: sender.id, name: sender.name },
                receiver: { id: receiver.id, name: receiver.name }
            }
        });
    }
    catch (error)
    {
        return serverError(res, error);
    }
}
