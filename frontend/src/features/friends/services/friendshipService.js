import { apiRequest } from "../../../services/api";

export async function userFriends()
{
    return await apiRequest("api/friends/list", {
        method: "GET"
    });
}

export async function userRequests()
{
    const response = await apiRequest("api/friends/pending");
    return response.data.receivedRequests;
}

export async function friendshipWith(userId)
{
    const response = await apiRequest(`api/friends/with/${userId}`);
    return response.data.friendship;
}

export async function sendRequest(receiverId)
{
    return await apiRequest("api/friends", {
        method: "POST",
        body: { receiverId }
    });
}

export async function acceptRequest(friendshipId)
{
    return await apiRequest(`api/friends/${friendshipId}/accept`, {
        method: "PUT"
    });
}

export async function declineRequest(friendshipId)
{
    return await apiRequest(`api/friends/${friendshipId}/decline`, {
        method: "DELETE"
    });
}

export async function removeRequest(userId)
{
    return await apiRequest(`api/friends/${userId}`, {
        method: "DELETE"
    });
}
export async function providerByUserId(userId)
{
    const response = await apiRequest(`api/providers/user/${userId}`);
    return response.data;
}
