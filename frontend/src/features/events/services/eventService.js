import { apiRequest } from "@/services/api";

export async function getProfile () {
    const data = await apiRequest("api/organiser/profile");
    return data;
}

export async function getMyEvents() {
    const data = await apiRequest("api/organiser/profile/events");
    return (data);
}

export async function getUpComingEvents() {
    const data = await apiRequest("api/organiser/profile/events/upcoming");
    return data;
}

export async function getPastEvents() {
    const data = await apiRequest("api/organiser/profile/events/past");
    return data;
}