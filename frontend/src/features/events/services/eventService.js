import { apiRequest } from "@/services/api";

export async function getProfile (id) {
        const url = id
        ? `api/organiser/profile/${id}`
        : "api/organiser/profile";
    return await apiRequest(url);
}

export async function getMyEvents(id) {
    const url = id
        ? `api/organiser/profile/${id}/events`
        : "api/organiser/profile/events";

    return await apiRequest(url);
}

export async function getUpComingEvents(id) {
    const url = id
        ? `api/organiser/profile/${id}/events/upcoming`
        : "api/organiser/profile/events/upcoming";

    return await apiRequest(url);
}

export async function getPastEvents(id) {
    const url = id
        ? `api/organiser/profile/${id}/events/past`
        : "api/organiser/profile/events/past";

    return await apiRequest(url);
}