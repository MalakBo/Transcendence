import multer from "multer";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { ORGANIZER_UPLOAD_DIR } from "../config/storage.js";

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, ORGANIZER_UPLOAD_DIR);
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

const uploadAvatar = multer({
    storage,
    fileFilter,
    limits: { fileSize: 200 * 1024 * 1024 }
});

export default uploadAvatar;
