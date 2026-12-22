import express from "express";
import { randomUUID } from "node:crypto";
import { join } from "node:path";
import { writeFile, unlink } from "node:fs/promises";

const readImage = express.raw({ type: "image/*", limit: "5mb" });

export function uploadImage(directory) {
    return [readImage, async (req, res, next) => {
        const type = req.headers["content-type"];
        let extension;

        if (type === "image/jpeg")
            extension = "jpg";
        else if (type === "image/png")
            extension = "png";
        else if (type === "image/webp")
            extension = "webp";
        else
            return res.status(415).json({ message: "Use JPEG, PNG or WebP." });

        if (!Buffer.isBuffer(req.body) || !req.body.length)
            return res.status(400).json({ message: "Select an image." });

        const filename = randomUUID() + "." + extension;
        const path = join(directory, filename);
        try {
            await writeFile(path, req.body, { flag: "wx" });
            req.file = { filename, path };
            next();
        } catch (error) {
            next(error);
        }
    }];
}
//fatima no remove
export async function discardUpload(file) {
    if (file)
        await unlink(file.path).catch(error => console.error("Cleanup failed", error));
}
