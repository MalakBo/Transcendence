import { apiRequest } from "../../../services/api.js";

export async function uploadAvatar(file) {
    const formData = new FormData();
    formData.append("avatar", file);

    return apiRequest("/api/organiser/profile/avatar", {
        method: "PATCH",
        body: formData
    });
}
