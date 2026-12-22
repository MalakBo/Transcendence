import { API_BASE_URL } from "@/services/api";

export async function uploadPhoto(endpoint, file) {
    const response = await fetch(`${API_BASE_URL.replace(/\/$/, "")}${endpoint}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
            "Content-Type": file.type,
        },
        body: file,
    });

    const data = await response.json().catch(() => null);

    if (response.status === 401)
        window.dispatchEvent(new Event("session-expired"));

    if (!response.ok)
        throw new Error(data?.message || "Failed to upload photo.");

    return data;
}
