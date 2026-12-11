import { apiRequest } from "@/services/api";

export async function PatchEvent(eventInfo, id, newImages = []) {
    const formData = new FormData();
    Object.entries(eventInfo).forEach(([key, value]) => {
        if (value === undefined || value === null) return;

        if (Array.isArray(value)) {
            formData.append(key, JSON.stringify(value));
        } else {
            formData.append(key, String(value));
        }
    });
    newImages.forEach((image) => {
        formData.append("images", image);
    });
    return await apiRequest(`/api/events/${id}`, {
        method: "PATCH",
        body: formData
    });
}