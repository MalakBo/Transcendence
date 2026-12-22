import { apiRequest } from "@/services/api";

export async function PatchEvent(eventInfo, id) {
    return await apiRequest(`/api/events/${id}`, {
        method: "PATCH",
        body: eventInfo
    });
}
