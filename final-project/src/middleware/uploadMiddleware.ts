import multer from "multer";
import fs from "node:fs";
import path from "node:path";
import { randomUUID } from "node:crypto";

// Membuat folder uploads jika belum tersedia
const uploadDir = path.resolve("uploads");

fs.mkdirSync(uploadDir, { recursive: true });

// Konfigurasi penyimpanan file
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadDir);
    },

    filename: (req, file, cb) => {
        const ext = file.mimetype === "image/png"
            ? ".png"
            : ".jpg";

        cb(null, `image-${randomUUID()}${ext}`);
    }
});

export const upload = multer({
    storage,

    limits: {
        fileSize: 2 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png"
        ];

        if (allowedTypes.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(new Error("Hanya file JPG dan PNG yang diizinkan"));
        }
    }
});