import { apiRequest } from "@/services/api";

export async function postEvent(event) {
    return await apiRequest("api/events/create-event", {
        method: "POST",
        body: event
    });
}

export async function uploadEventImage(id, picture) {
    return await apiRequest(`api/events/${id}/image`, {
        method: "PATCH",
        headers: {
            "Content-Type": picture.type
        },
        body: picture
    });
}
