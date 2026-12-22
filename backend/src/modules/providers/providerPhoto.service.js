import path from "node:path";
import { unlink } from "node:fs/promises";
import { PROVIDER_UPLOAD_DIR } from "../../config/storage.js";

export async function deleteProviderPhoto(photoUrl) {
    if (!photoUrl || !photoUrl.startsWith("/uploads/providers/"))
        return;

    const filename = path.basename(photoUrl);
    const extension = path.extname(filename);

    const allowedExtensions = [".jpg", ".jpeg", ".png", ".webp"];

    if (!allowedExtensions.includes(extension))
        return;

    const filePath = path.join(PROVIDER_UPLOAD_DIR, filename);

    try {
        await unlink(filePath);
    } catch (error) {
        if (error.code !== "ENOENT") {
            throw error;
        }
    }
}
export async function cleanupPhoto(photoUrl) {
    try {
        await deleteProviderPhoto(photoUrl);
    } catch (error) {
        console.error("Photo cleanup error:", error);
    }
}