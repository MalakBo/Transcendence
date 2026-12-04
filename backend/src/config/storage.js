import path from "node:path";
import { fileURLToPath } from "node:url";
import { mkdir } from "node:fs/promises";

const defaultUploadDir = fileURLToPath(
    new URL("../../uploads/", import.meta.url)
);

export const UPLOAD_DIR = path.resolve(process.env.UPLOAD_DIR || defaultUploadDir);

export const PROVIDER_UPLOAD_DIR = path.join(UPLOAD_DIR, "providers");

export async function initializeStorage() {
    await mkdir(PROVIDER_UPLOAD_DIR, {
        recursive: true,
        mode: 0o700,
    });
}
