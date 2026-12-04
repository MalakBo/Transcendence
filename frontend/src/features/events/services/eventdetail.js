import { apiRequest } from "@/services/api";

export async function getMyEvents (id) {
    const data = await apiRequest(`api/events/${id}`);
    return data;
}