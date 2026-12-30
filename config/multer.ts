import multer from "multer";
import path from "path";
import fs from "fs";
import crypto from "crypto";
import { getCleanName } from "../utils/fileName";

const uploadDir = path.join(process.cwd(), "uploads");

if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir, { recursive: true });
}

const allowedMimeTypes = ["image/jpeg", "image/png", "application/pdf"];

const allowedExtensions = [".jpg", ".jpeg", ".png", ".pdf"];

const storage = multer.diskStorage({
    destination: (req, _file, cb) => {
        if (!req.userId) {
            return cb(new Error("User authentication required"), "");
        }

        const userUploadDir = path.join(uploadDir, req.userId);

        if (!fs.existsSync(userUploadDir)) {
            fs.mkdirSync(userUploadDir, { recursive: true });
        }

        cb(null, userUploadDir);
    },

    filename: (_req, file, cb) => {
        const cleanName = getCleanName(file.originalname);
        const extension = path.extname(cleanName);
        const uniqueName = `${crypto.randomUUID()}${extension}`;

        cb(null, uniqueName);
    },
});

const upload = multer({
    storage,

    limits: {
        fileSize: 5 * 1024 * 1024,
    },

    fileFilter: (_req, file, cb) => {
        const extension = path.extname(file.originalname).toLowerCase();

        if (allowedMimeTypes.includes(file.mimetype) && allowedExtensions.includes(extension)) {
            cb(null, true);
        } else {
            cb(new Error("Only JPG, JPEG, PNG and PDF files are allowed."));
        }
    },
});

export default upload;
