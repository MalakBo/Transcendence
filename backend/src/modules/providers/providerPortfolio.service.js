import { db } from "../../prisma/db.ts";
import { saveProviderPhoto, deleteProviderPhoto } from "./providerPhoto.service.js";

const portfolio = db.orm.public.ProviderPortfolioPhoto;

async function cleanupPhoto(imageUrl) {
    try {
        await deleteProviderPhoto(imageUrl);
    } catch (error) {
        console.error("Protfolio photo cleanup error:", error);
    }
}

export async function findPortfolioPhotos(providerId) {
    return portfolio
        .where({ providerId })
        .select("id", "providerId", "imageUrl", "createdAt")
        .all();
}

export async function createPortfolioPhoto(providerId, buffer) {
    let imageUrl = null;

    try {
        imageUrl = await saveProviderPhoto(buffer, "portfolio");

        const photo = await portfolio.create({ providerId, imageUrl });
        return photo;
    } catch(error) {
        if(imageUrl) {
            await cleanupPhoto(imageUrl);
        }
        throw error;
    }
}

export async function deletePortfolioPhoto(providerId, photoId) {
    const photo = await portfolio
        .where({ id: photoId, providerId, })
        .select("id", "imageUrl")
        .first();

    if(!photo) {
        return false;
    }

    await portfolio
        .where ({ id: photoId, providerId })
        .delete();

    await cleanupPhoto(photo.imageUrl);
    return true;
}