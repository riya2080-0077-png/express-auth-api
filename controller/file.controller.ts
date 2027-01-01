import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import File from "../models/file.model";
import { getCleanName, getDisplayName } from "../utils/fileName";
import { categorizeImage } from "../services/gemini.service";

const uploadDir = path.join(process.cwd(), "uploads");

// Validate filename
const getValidFilename = (param: string | string[] | undefined): string | null => {
    if (typeof param !== "string" || !param.trim()) {
        return null;
    }

    if (path.basename(param) !== param) {
        return null;
    }

    return param;
};

// Get authenticated user's upload directory
const getUserUploadDir = (userId: string) => {
    return path.join(uploadDir, userId);
};

// 1. Upload file and categorize using Gemini
export const uploadFile = async (req: Request, res: Response) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select a file to upload",
            });
        }

        // Generate image category using Gemini
        const category = await categorizeImage(req.file.path, req.file.mimetype);

        // Prepare file information
        const cleanName = getCleanName(req.file.originalname);
        const displayName = getDisplayName(req.file.originalname);

        // Save file metadata and category in MongoDB
        const savedFile = await File.create({
            userId: req.userId,
            filename: req.file.filename,
            cleanName,
            displayName,
            mimeType: req.file.mimetype,
            size: req.file.size,
            category,
        });

        return res.status(201).json({
            success: true,
            message: "File uploaded and categorized successfully",
            file: savedFile,
        });
    } catch (error) {
        // Remove uploaded file if Gemini or database operation fails
        if (req.file?.path && fs.existsSync(req.file.path)) {
            await fs.promises.unlink(req.file.path).catch(() => {});
        }

        console.error("File upload error:", error);

        return res.status(500).json({
            success: false,
            message: "File upload or image categorization failed",
        });
    }
};

// 2. Get all files belonging to logged-in user
export const getAllFiles = async (req: Request, res: Response) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const files = await File.find({
            userId: req.userId,
            isDeleted: false,
        }).sort({ uploadedAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Files fetched successfully",
            files,
        });
    } catch (error) {
        console.error("Fetch files error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch files",
        });
    }
};

// 3. Download own file
export const downloadFile = async (req: Request, res: Response) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const filename = getValidFilename(req.params.filename);

        if (!filename) {
            return res.status(400).json({
                success: false,
                message: "Invalid filename",
            });
        }

        const file = await File.findOne({
            userId: req.userId,
            filename,
            isDeleted: false,
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found",
            });
        }

        const filePath = path.join(getUserUploadDir(req.userId), filename);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: "File not found on server",
            });
        }

        return res.download(filePath, filename);
    } catch (error) {
        console.error("File download error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to download file",
        });
    }
};

// 4. Soft delete own file (Move to Trash)
export const deleteFile = async (req: Request, res: Response) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const filename = getValidFilename(req.params.filename);

        if (!filename) {
            return res.status(400).json({
                success: false,
                message: "Invalid filename",
            });
        }

        const file = await File.findOne({
            userId: req.userId,
            filename,
            isDeleted: false,
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found",
            });
        }

        // Move file to Trash without permanently deleting it
        file.isDeleted = true;
        await file.save();

        return res.status(200).json({
            success: true,
            message: "File moved to trash successfully",
        });
    } catch (error) {
        console.error("File soft deletion error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to move file to trash",
        });
    }
};

// 5. Get all deleted files (Trash)
export const getTrashFiles = async (req: Request, res: Response) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const files = await File.find({
            userId: req.userId,
            isDeleted: true,
        }).sort({ uploadedAt: -1 });

        return res.status(200).json({
            success: true,
            message: "Trash files fetched successfully",
            files,
        });
    } catch (error) {
        console.error("Fetch trash files error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to fetch trash files",
        });
    }
};

// 6. Restore deleted file from Trash
export const restoreFile = async (req: Request, res: Response) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const filename = getValidFilename(req.params.filename);

        if (!filename) {
            return res.status(400).json({
                success: false,
                message: "Invalid filename",
            });
        }

        const file = await File.findOne({
            userId: req.userId,
            filename,
            isDeleted: true,
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found in Trash",
            });
        }

        // Restore file from Trash
        file.isDeleted = false;
        await file.save();

        return res.status(200).json({
            success: true,
            message: "File restored successfully",
            file,
        });
    } catch (error) {
        console.error("File restore error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to restore file",
        });
    }
};

// 7. Permanently delete file from Trash
export const permanentlyDeleteFile = async (req: Request, res: Response) => {
    try {
        if (!req.userId) {
            return res.status(401).json({
                success: false,
                message: "Authentication required",
            });
        }

        const filename = getValidFilename(req.params.filename);

        if (!filename) {
            return res.status(400).json({
                success: false,
                message: "Invalid filename",
            });
        }

        const file = await File.findOne({
            userId: req.userId,
            filename,
            isDeleted: true,
        });

        if (!file) {
            return res.status(404).json({
                success: false,
                message: "File not found in Trash",
            });
        }

        const filePath = path.join(getUserUploadDir(req.userId), filename);

        if (fs.existsSync(filePath)) {
            await fs.promises.unlink(filePath);
        }

        await File.deleteOne({ _id: file._id });

        return res.status(200).json({
            success: true,
            message: "File permanently deleted successfully",
        });
    } catch (error) {
        console.error("Permanent file deletion error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to permanently delete file",
        });
    }
};
