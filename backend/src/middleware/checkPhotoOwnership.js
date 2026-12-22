import { db } from "../prisma/db.ts";

const photoFields = {
    logo: "logoUrl",
    cover: "coverUrl"
};

export async function checkPhotoOwnership(req, res, next) {
    try {
        const { id, providerId, serviceId, kind } = req.params;

        const provider = await db.orm.public.ProviderProfile
            .where({ id: providerId ?? id })
            .select("id", "userId", "logoUrl", "coverUrl")
            .first();

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found."
            });
        }

        if (provider.userId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "Access denied."
            });
        }

        if (serviceId) {
            const service = await db.orm.public.ProviderService
                .where({ id: serviceId, providerId: provider.id })
                .select("id", "providerId", "imageUrl")
                .first();

            if (!service) {
                return res.status(404).json({
                    success: false,
                    message: "Service not found."
                });
            }

            req.photoService = service;
        } else {
            if (!Object.hasOwn(photoFields, kind)) {
                return res.status(400).json({
                    success: false,
                    message: "Invalid photo type."
                });
            }

            req.photoProvider = provider;
            req.photoField = photoFields[kind];
        }

        next();
    } catch (error) {
        console.error("Photo ownership error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to verify ownership."
        });
    }
}