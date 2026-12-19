
import multer from "multer";
import sharp from "sharp";
import path from "node:path";
import { randomUUID } from "node:crypto";
import { mkdir, unlink } from "node:fs/promises";

const allowedTypes = {
    "image/jpeg": "jpeg",
    "image/png": "png",
    "image/webp": "webp"
};

function createImageUpload(destination, maxFileSize = 5 * 1024 * 1024) {
    const multerUpload = multer({
        storage: multer.memoryStorage(),

        fileFilter: (req, file, cb) => {
            if (!allowedTypes[file.mimetype]) {
                return cb(new Error("Only JPEG, PNG, and WebP images are allowed."));
            }

            cb(null, true);
        },

        limits: {
            fileSize: maxFileSize,
            files: 5
        }
    });

    async function processImage(file) {
        let outputPath;

        try {
            // Decode the actual uploaded file.
            const image = sharp(file.buffer, {
                failOn: "error",
                limitInputPixels: 40_000_000
            });

            const metadata = await image.metadata();

            // Check the actual image format, not just the supplied MIME type.
            if (
                !metadata.format ||
                allowedTypes[file.mimetype] !== metadata.format
            ) {
                throw new Error("The uploaded file is not a valid image.");
            }

            await mkdir(destination, { recursive: true, mode: 0o700 });

            const filename = `${randomUUID()}.webp`;
            outputPath = path.join(destination, filename);

            // Re-encode the image. Never save the original upload.
            await sharp(file.buffer, {
                failOn: "error",
                limitInputPixels: 40_000_000
            })
                .rotate()
                .webp({ quality: 85 })
                .toFile(outputPath);

            // Preserve the file properties expected by existing controllers.
            file.filename = filename;
            file.destination = destination;
            file.path = outputPath;
            file.mimetype = "image/webp";
            file.originalname = filename;
            delete file.buffer;

            return file;
        } catch (error) {
            if (outputPath) {
                await unlink(outputPath).catch(() => {});
            }

            error.status = 400;
            throw error;
        }
    }

    function createMiddleware(multerMiddleware, isMultiple = false) {
        return (req, res, next) => {
            multerMiddleware(req, res, async (error) => {
                if (error) {
                    error.status = 400;
                    return next(error);
                }

               const processedFiles = [];
                try {
                    if (isMultiple) {
                        const files = req.files || [];
                        for (const file of files) {
                            await processImage(file);
                            processedFiles.push(file.path);
                        }
                    } else if (req.file) {
                        await processImage(req.file);
                        processedFiles.push(req.file.path);
                    }
                    next();
                } catch (processingError) {
                    await Promise.all(processedFiles.map(filePath => unlink(filePath).catch(() => {})));
                    next(processingError);
                }
            });
        };
    }

    return {
        single(fieldName) {
            return createMiddleware(multerUpload.single(fieldName));
        },

        array(fieldName, maxCount = 5) {
            return createMiddleware(
                multerUpload.array(fieldName, maxCount),
                true
            );
        }
    };
}

export default createImageUpload;
