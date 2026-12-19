import { db } from "../../prisma/db.ts";
import { saveProviderPhoto, deleteProviderPhoto } from "./providerPhoto.service.js";

const photoFields = { logo: "logoUrl", cover: "coverUrl" };

export async function checkPhotoOwnership(req, res, next) {
    try {
        const { id, kind } = req.params;
        if(!Object.hasOwn(photoFields, kind)) {
            return res.status(400).json({
                success: false,
                message: "Invalid photo type.",
            });
        }
        const provider = await db.orm.public.ProviderProfile.where({ id })
            .select("id", "userId", "logoUrl", "coverUrl")
            .first();
        if(!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found.",
            });
        }
        if(provider.userId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You do not have permission to modify this provider's photo.",
            });
        }
        req.photoProvider = provider;
        req.photoField = photoFields[kind];
        next();
    } catch (error) {
        console.error("Photo ownership error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to verify provider ownership.",
        });
    }
}
async function cleanupPhoto(photoUrl) {
    try {
        await deleteProviderPhoto(photoUrl);
    } catch (error) {
        console.error("Photo cleanup error:", error);
    }
}
export async function uploadProviderPhoto(req, res) {
    let newPhotoUrl = null;
    let databaseUpdated = false;

    try {
        if(!req.file?.buffer) {
            return res.status(400).json({
                success: false,
                message: "Please select an image",
            });
        }
        const provider = req.photoProvider;
        const field = req.photoField;
        const oldPhotoUrl = provider[field] ?? null;

        newPhotoUrl = await saveProviderPhoto(req.file.buffer, req.params.kind);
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
        if(error.code === "INVALID_IMAGE") {
            return res.status(415).json({
                success: false,
                message: "Invalid or unsupported image.",
            });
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