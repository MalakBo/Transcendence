import { apiRequest } from "@/services/api";

export async function getEventById(id) {
    return await apiRequest(`/api/events/${id}`);
}

export async function deleteEvent(id) {
    return await apiRequest(`/api/events/${id}`, {
        method: "DELETE"
    });
}

export async function updateEventImage(id, action, index, file = null) {
    const formData = new FormData();
    formData.append("action", action);
    formData.append("index", String(index));
    if (file)
        formData.append("image", file);
    return await apiRequest(`/api/events/${id}/images`, {
        method: "PATCH",
        body: formData
    });
}