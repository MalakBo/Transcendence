import { db } from "../../prisma/db.ts";
import { cleanupPhoto } from "./providerPhoto.service.js";

export async function uploadServicePhoto(req, res) {
    let newPhotoUrl = null;
    let databaseUpdated = false;

    try {
        const service = req.photoService;
        

        newPhotoUrl = `/uploads/providers/${req.file.filename}`;
        const updatedService = await db.orm.public.ProviderService
            .where({
                id: service.id,
                providerId: service.providerId,
                imageUrl: null,
            })
            .select("id","providerId", "imageUrl")
            .update({ imageUrl: newPhotoUrl });
        if(!updatedService) {
            await cleanupPhoto(newPhotoUrl);
            return res.status(409).json({
                success: false,
                message: "Service unavailable or already has a photo.",
            });
        }
        databaseUpdated = true;

        return res.status(200).json({
            success: true,
            message: "Service photo uploaded successfully.",
            data: updatedService,
        });
    } catch (error) {
        if(newPhotoUrl && !databaseUpdated) {
            await cleanupPhoto(newPhotoUrl);
        }
        console.error("Service photo upload error:", error);
        return res.status(500).json({
            success: false,
            message: "Failed to upload service photo.",
        });
    }
}
