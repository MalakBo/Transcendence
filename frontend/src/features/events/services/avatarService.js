import { apiRequest } from "../../../services/api.js";

export async function uploadAvatar(file) {
    return apiRequest("/api/organiser/profile/avatar", {
        method: "PATCH",
        headers: {
            "Content-Type": file.type,
        },
        body: file,
    });
}

export async function uploadCover(file) {
    return apiRequest("/api/organiser/profile/cover", {
        method: "PATCH",
        headers: {
            "Content-Type": file.type,
        },
        body: file,
    });
}

export async function deleteAvatar() {
    return apiRequest("/api/organiser/profile/avatar", {
        method: "DELETE",
    });
}

export async function deleteCover() {
    return apiRequest("/api/organiser/profile/cover", {
        method: "DELETE",
    });
}