import { Request, Response } from "express";
import fs from "fs";
import path from "path";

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

// 1. Upload file
export const uploadFile = (req: Request, res: Response) => {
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

    return res.status(201).json({
        success: true,
        message: "File uploaded successfully",
        file: {
            filename: req.file.filename,
            originalName: req.file.originalname,
            size: req.file.size,
        },
    });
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

        const userUploadDir = getUserUploadDir(req.userId);

        if (!fs.existsSync(userUploadDir)) {
            return res.status(200).json({
                success: true,
                message: "Files fetched successfully",
                files: [],
            });
        }

        const filenames = await fs.promises.readdir(userUploadDir);

        const files = await Promise.all(
            filenames.map(async (filename) => {
                const filePath = path.join(userUploadDir, filename);
                const stats = await fs.promises.stat(filePath);

                return {
                    filename,
                    size: stats.size,
                    uploadedAt: stats.birthtime,
                };
            })
        );

        return res.status(200).json({
            success: true,
            message: "Files fetched successfully",
            files,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Unable to fetch files",
        });
    }
};

// 3. Download own file
export const downloadFile = (req: Request, res: Response) => {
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

    const filePath = path.join(getUserUploadDir(req.userId), filename);

    if (!fs.existsSync(filePath)) {
        return res.status(404).json({
            success: false,
            message: "File not found",
        });
    }

    return res.download(filePath, filename);
};

// 4. Delete own file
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

        const filePath = path.join(getUserUploadDir(req.userId), filename);

        if (!fs.existsSync(filePath)) {
            return res.status(404).json({
                success: false,
                message: "File not found",
            });
        }

        await fs.promises.unlink(filePath);

        return res.status(200).json({
            success: true,
            message: "File deleted successfully",
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "File deletion failed",
        });
    }
};
