import { db } from "../../prisma/db.ts";
import { cleanupPhoto } from "./providerPhoto.service.js";

export async function uploadProviderPhoto(req, res) {
    let newPhotoUrl = null;
    let databaseUpdated = false;

    try {
        const provider = req.photoProvider;
        const field = req.photoField;
        const oldPhotoUrl = provider[field] ?? null;

        newPhotoUrl = `/uploads/providers/${req.file.filename}`;
        const updatedProvider = await db.orm.public.ProviderProfile
            .where({
                id: provider.id,
                userId: req.user.id,
                [field]: oldPhotoUrl,
            })
            .select("id", "logoUrl", "coverUrl")
            .update({ [field]: newPhotoUrl });
        if(!updatedProvider) {
            await cleanupPhoto(newPhotoUrl);
            return res.status(409).json({
                success: false,
                message: "Profile changed. Please try again.",
            });
        }
        databaseUpdated = true;
        await cleanupPhoto(oldPhotoUrl);
        return res.status(200).json({
            success: true,
            message: "Photo uploaded successfully.",
            data: updatedProvider,
        });
    } catch (error) {
        if(newPhotoUrl && !databaseUpdated) {
            await cleanupPhoto(newPhotoUrl);
        }
        console.error("Photo upload error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to upload photo.",
        });
    }
}
export async function removeProviderPhoto(req, res) {
    try {
        const provider = req.photoProvider;
        const field = req.photoField;
        const oldPhotoUrl = provider[field] ?? null;

        const updatedProvider = await db.orm.public.ProviderProfile
            .where({
                id: provider.id,
                userId: req.user.id,
                [field]: oldPhotoUrl,
            })
            .select("id", "logoUrl", "coverUrl")
            .update({ [field]: null });
        if(!updatedProvider) {
            return res.status(409).json({
                success: false,
                message: "Profile changed. Please try again.",
            });
        }
        await cleanupPhoto(oldPhotoUrl);
        return res.status(200).json({
            success: true,
            message: "Photo removed successfully.",
            data: updatedProvider,
        });
    } catch (error) {
        console.error("Photo removal error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to remove photo.",
        });
    }
}