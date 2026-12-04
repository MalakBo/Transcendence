import multer from "multer";
import { error } from "node:console";
import { messages } from "../modules/chat/chat.controller";

const MAX_IMAGE_SIZE = 5 * 1024 * 1024;

const allowedImageTypes = [ "image/jpeg", "image/png", "image/webp",];

const upload = multer ({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: MAX_IMAGE_SIZE,
        files: 1,
        fields: 0,
        parts: 2,
    },
    fileFilter: (req, file, callback) => {
        if(!allowedImageTypes.includes(file.mimetype)) {
            const error = new Error("Unsupported image type.");
            error.code = "UNSUPPORTED_IMAGE_TYPE";
            return callback(error);
        }
        callback(null, true);
    },
});

export function uploadImage(req, res, next) {
    upload.single("file")(req, res, (error) => {
        if(error) {
            if(error.code === "LIMIT_FILE_SIZE") {
                return res.status(413).json({
                    success: false,
                    message: "Image must not exceed 5 MB.",
                });
            }
            if (error.code === "UNSUPPORTED_IMAGE_TYPE") {
                return res.status(415).json({
                    success: false,
                    message: "Only JPEG, PNG and WebP images are allowed.",
                });
            }
            return res.status(400).json({
                success: false,
                message: "Invalid image upload.",
            });
        }
        next();
    });
}