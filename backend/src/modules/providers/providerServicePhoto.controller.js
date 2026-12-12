import { db } from "../../prisma/db.ts";
import { saveProviderPhoto, deleteProviderPhoto } from "./providerPhoto.service.js";

export async function checkServicePhotoOwnership(req, res, next) {
    try {
        const { providerId, serviceId } = req.params;
        const provider = await db.orm.public.ProviderProfile
            .where({ id: providerId })
            .select("id", "userId")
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
                message: "You cannot modify another provider's service photo.",
            });
        }
        const service = await db.orm.public.ProviderService
            .where({ id: serviceId, providerId })
            .select("id", "providerId", "imageUrl")
            .first();
        if(!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found.",
            });
        }
        req.photoService = service;
        next();
    } catch (error) {
        console.error("Service photo ownership error:", error);
        res.status(500).json({
            success: false,
            message: "Failed to verify service ownership.",
        });
    }
}
async function cleanupPhoto(photoUrl) {
    try {
        await deleteProviderPhoto(photoUrl);
    } catch (error) {
        console.error("Service photo cleanup error:", error);
    }
}
export async function uploadServicePhoto(req, res) {
    let newPhotoUrl = null;
    let databaseUpdated = false;

    try {
        if(!req.file?.buffer) {
            return res.status(400).json({
                success: false,
                message: "Please select an image.",
            });
        }
        
        const service = req.photoService;
        const oldPhotoUrl = service.imageUrl ?? null;

        newPhotoUrl = await saveProviderPhoto(req.file.buffer, "service");

        const updatedService = await db.orm.public.ProviderService
            .where({
                id: service.id,
                providerId: service.providerId,
                imageUrl: oldPhotoUrl,
            })
            .select("id","providerId", "imageUrl")
            .update({ imageUrl: newPhotoUrl });
        if(!updatedService) {
            await cleanupPhoto(newPhotoUrl);
            return res.status(409).json({
                success: false,
                message: "Service changed. Please try again.",
            });
        }
        databaseUpdated = true;
        await cleanupPhoto(oldPhotoUrl);
        return res.status(200).json({
            success: true,
            message: "Service photo updated successfully.",
            data: updatedService,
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
        console.error("Service photo upload error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to upload service photo.",
        });
    }
}
export async function removeServicePhoto(req, res) {
    try {
        const service = req.photoService;
        const oldPhotoUrl = service.imageUrl ?? null;

        const updatedService = await db.orm.public.ProviderService
            .where({
                id: service.id,
                providerId: service.providerId,
                imageUrl: oldPhotoUrl,
            })
            .select("id","providerId", "imageUrl")
            .update({ imageUrl: null });
        if(!updatedService) {
            return res.status(409).json({
                success: false,
                message: "Service changed. Please try again.",
            });
        }
        await cleanupPhoto(oldPhotoUrl);
        return res.status(200).json({
            success: true,
            message: "Service photo removed successfully.",
            data: updatedService,
        });
    } catch (error) {
        console.error("Service photo removal error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to remove service photo.",
        });
    }
}