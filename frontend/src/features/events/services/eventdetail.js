import { apiRequest } from "@/services/api";

export async function getEventById(id) {
    return await apiRequest(`/api/events/${id}`);
}

export async function deleteEvent(id) {
    return await apiRequest(`/api/events/${id}`, {
        method: "DELETE"
    });
}