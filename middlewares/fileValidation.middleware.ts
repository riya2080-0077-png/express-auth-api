import { Request, Response, NextFunction } from "express";
import fs from "fs/promises";
import path from "path";

const allowedMimeTypes = ["image/jpeg", "image/png", "application/pdf"];

export const validateFileContent = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const { fileTypeFromFile } = await import("file-type");

        if (!req.file) {
            return next();
        }

        const filePath = req.file.path;

        // Check actual file content
        const fileType = await fileTypeFromFile(filePath);

        if (!fileType || !allowedMimeTypes.includes(fileType.mime)) {
            await fs.unlink(filePath);

            return res.status(400).json({
                success: false,
                message: "Invalid file content. Only JPG, PNG and PDF files are allowed.",
            });
        }

        // Check extension against actual content
        const originalExtension = path.extname(req.file.originalname).toLowerCase();

        const validExtensions: Record<string, string[]> = {
            "image/jpeg": [".jpg", ".jpeg"],
            "image/png": [".png"],
            "application/pdf": [".pdf"],
        };

        if (!validExtensions[fileType.mime]?.includes(originalExtension)) {
            await fs.unlink(filePath);

            return res.status(400).json({
                success: false,
                message: "File extension does not match its actual content.",
            });
        }

        next();
    } catch (error) {
        console.error("File validation error:", error);

        if (req.file?.path) {
            await fs.unlink(req.file.path).catch(() => {});
        }

        return res.status(400).json({
            success: false,
            message: "Unable to validate uploaded file.",
        });
    }
};
