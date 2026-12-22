import { apiRequest } from "../../../services/api.js";
import { uploadPhoto } from "@/features/providers/services/uploadPhoto";

export async function uploadAvatar(file) {
    return uploadPhoto("/api/organiser/profile/avatar", file);
}

export async function uploadCover(file) {
    return uploadPhoto("/api/organiser/profile/cover", file);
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