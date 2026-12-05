
import { db } from "../../prisma/db.ts";

import { findPortfolioPhotos, createPortfolioPhoto, deletePortfolioPhoto, } from "./providerPortfolio.service.js";

export async function checkPortfolioOwnership(req, res, next) {
    try {
        const { id } = req.params;

        const provider = await db.orm.public.ProviderProfile
            .where({ id })
            .select("id", "userId")
            .first();

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found.",
            });
        }

        if (provider.userId !== req.user.id) {
            return res.status(403).json({
                success: false,
                message: "You cannot modify another provider's portfolio.",
            });
        }

        next();
    } catch (error) {
        console.error("Portfolio ownership error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to verify portfolio ownership.",
        });
    }
}

export async function getPortfolio(req, res) {
    try {
        const { id } = req.params;

        const provider = await db.orm.public.ProviderProfile
            .where({ id })
            .select("id")
            .first();

        if (!provider) {
            return res.status(404).json({
                success: false,
                message: "Provider not found.",
            });
        }

        const photos = await findPortfolioPhotos(id);

        return res.status(200).json({
            success: true,
            data: photos,
        });
    } catch (error) {
        console.error("Get portfolio error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to load portfolio.",
        });
    }
}

export async function uploadPortfolioPhoto(req, res) {
    try {
        if (!req.file?.buffer) {
            return res.status(400).json({
                success: false,
                message: "Please select an image.",
            });
        }

        const photo = await createPortfolioPhoto(
            req.params.id,
            req.file.buffer
        );

        return res.status(201).json({
            success: true,
            message: "Portfolio photo added successfully.",
            data: photo,
        });
    } catch (error) {
        if (error.code === "INVALID_IMAGE") {
            return res.status(415).json({
                success: false,
                message: "Invalid or unsupported image.",
            });
        }

        console.error("Portfolio upload error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to upload portfolio photo.",
        });
    }
}

export async function removePortfolioPhoto(req, res) {
    try {
        const { id, photoId } = req.params;

        const removed = await deletePortfolioPhoto(id, photoId);

        if (!removed) {
            return res.status(404).json({
                success: false,
                message: "Portfolio photo not found.",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Portfolio photo removed successfully.",
        });
    } catch (error) {
        console.error("Portfolio deletion error:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to remove portfolio photo.",
        });
    }
}
