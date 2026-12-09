import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { EVENT_UPLOAD_DIR } from "../config/storage.js";

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, EVENT_UPLOAD_DIR);
    },

    filename: (req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();
        cb(null, `${randomUUID()}${extension}`);
    }
});

const fileFilter = (req, file, cb) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (allowedTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error("Only JPEG, PNG, and WebP images are allowed."));
    }
};

const uploadEventImages = multer({
    storage,
    fileFilter,
    limits: {
        fileSize: 5 * 1024 * 1024
    }
});

export default uploadEventImages;