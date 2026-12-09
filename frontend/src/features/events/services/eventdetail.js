import { apiRequest } from "@/services/api";

export async function deleteEvent(id) {
    const data = await apiRequest(`/api/events/${id}`, {
        method: "DELETE"
    });
    return data;
}

export async function getMyEvents (id) {
    const data = await apiRequest(`api/events/${id}`);
    return data;
}