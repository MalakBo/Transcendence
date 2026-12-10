import sharp from "sharp";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { writeFile, unlink } from "node:fs/promises";
import { PROVIDER_UPLOAD_DIR, initializeStorage, } from "../../config/storage.js";

const imageSizes = {
    logo: {
        width: 512,
        height: 512,
    },
    cover: {
        width: 1920,
        height: 1080,
    },
    service: {
        width: 1200,
        height: 900,
    },
    portfolio: {
    width: 1600,
    height: 1600,
    },
};

const allowedFormats = ["jpeg", "png", "webp"];

export async function saveProviderPhoto(buffer, kind) {
    if(!Object.hasOwn(imageSizes, kind)) {
        throw new Error("Invalid photo kind.");
    }
let OptimizedImage;

try {
    const image = sharp(buffer, {
        limitInputPixels: 25000000,
        failOn: "warning",
    });
    const metadata = await image.metadata();

    if(!allowedFormats.includes(metadata.format) || (metadata.pages ?? 1) > 1) {
        throw new Error("Unsupported image format.");
    }
    OptimizedImage = await image .rotate() .resize({
        ...imageSizes[kind],
        fit: "inside",
        withoutEnlargement: true,
    })
    .webp({ quality: 85 })
    .toBuffer();
} catch {
    const error = new Error("Invalid or unsupported image.");
    error.code = "INVALID_IMAGE";
    throw error;
}
await initializeStorage();
const filename = `${randomUUID()}.webp`;
const filePath = path.join(PROVIDER_UPLOAD_DIR, filename);

await writeFile(filePath, OptimizedImage, {
    flag: "wx",
    mode: 0o600,
});
return `/uploads/providers/${filename}`;
}
export async function deleteProviderPhoto(photoUrl) {
    if(!photoUrl)
        return;
    const pattern = /^\/uploads\/providers\/([a-f0-9-]{36}\.webp)$/;
    const match = photoUrl.match(pattern);
    if(!match)
        return;
    const filePath = path.join(PROVIDER_UPLOAD_DIR, match[1]);
    try {
        await unlink(filePath);
    } catch (error) {
        if(error.code !== "ENOENT") {
            throw error;
        }
    }
}