import { apiRequest } from "../../../services/api";

export async function userFriends()
{
    return await apiRequest("friends/list", {
        method: "GET"
    });
}

export async function userRequests()
{
    const response = await apiRequest("/friends/pending");
    return response.data.receivedRequests;
}

export async function acceptRequest(friendshipId)
{
    return await apiRequest(`/friends/${friendshipId}/accept`, {
        method: "PUT"
    });
}

export async function sendRequest(receiverId)
{
    return await apiRequest("/friends", {
        method: "POST",
        body: { receiverId }
    });
}