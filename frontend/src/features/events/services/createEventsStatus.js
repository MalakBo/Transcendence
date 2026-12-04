import { apiRequest } from "@/services/api";

export async function postEvent(event) {
    const data = await apiRequest("api/events/create-event", {
        method: "POST",
        body: event
    });
    return (data);
}
