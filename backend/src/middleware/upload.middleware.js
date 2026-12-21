import express from "express";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { mkdir, writeFile, unlink } from "node:fs/promises";

const allowedTypes = {
    "image/jpeg": "jpg",
    "image/png": "png",
    "image/webp": "webp"
};

const readImage = express.raw({
    type: ["image/jpeg", "image/png", "image/webp"],
    limit: "5mb"
});

export function uploadImage(directory) {
    return [
        readImage,

        async (req, res, next) => {
            let outputPath;

            try {
                const contentType = req.headers["content-type"];
                const extension = allowedTypes[contentType];

                if (!extension) {
                    return res.status(415).json({
                        message: "Only JPEG, PNG, and WebP images are allowed."
                    });
                }

console.log("IMAGE UPLOAD DEBUG:", {
    contentType: req.headers["content-type"],
    contentLength: req.headers["content-length"],
    isBuffer: Buffer.isBuffer(req.body),
    bodyLength: req.body?.length
});

                if (!Buffer.isBuffer(req.body) || req.body.length === 0) {
                    return res.status(400).json({
                        message: "Please select an image."
                    });
                }

                await mkdir(directory, {
                    recursive: true,
                    mode: 0o700
                });

                const filename = `${randomUUID()}.${extension}`;
                outputPath = path.join(directory, filename);

                await writeFile(outputPath, req.body, {
                    flag: "wx",
                    mode: 0o600
                });

                req.file = {
                    filename,
                    path: outputPath,
                    destination: directory,
                    mimetype: contentType
                };

                return next();
            } catch (error) {
                if (outputPath) {
                    await unlink(outputPath).catch(() => {});
                }

                return next(error);
            }
        }
    ];
}

export async function discardUpload(file) {
    if (file?.path) {
        await unlink(file.path).catch((error) => {
            console.error("Upload cleanup failed:", error);
        });
    }
}
