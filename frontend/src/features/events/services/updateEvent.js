import { apiRequest } from "@/services/api";


export async function PatchEvent (eventInfo, id){
    const data = await apiRequest(`api/events/${id}`, {
        method: "PATCH",
        body: eventInfo
    });
    return data;
}