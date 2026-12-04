import { apiRequest } from "@/services/api";

export async function patchProfile(profileInfo) {
    const data = await apiRequest("api/organiser/profile", {
        method: "PATCH",
        body: profileInfo
    });
    return data;
}