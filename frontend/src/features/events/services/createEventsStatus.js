import { apiRequest } from "@/services/api";
import { uploadPhoto } from "@/features/providers/services/uploadPhoto";

export async function postEvent(event) {
    return await apiRequest("api/events/create-event", {
        method: "POST",
        body: event
    });
}

export async function uploadEventImage(id, picture) {
    return uploadPhoto(`/api/events/${id}/image`, picture);
}

