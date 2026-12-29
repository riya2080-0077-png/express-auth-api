import { Request, Response, NextFunction } from "express";
import multer from "multer";

export const errorHandler = (err: Error, req: Request, res: Response, next: NextFunction) => {
    console.error("API Error:", err.message);

    // Handle Multer file size error
    if (err instanceof multer.MulterError) {
        if (err.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                success: false,
                message: "File size exceeds the 5 MB limit.",
            });
        }

        return res.status(400).json({
            success: false,
            message: "File upload failed.",
        });
    }

    // Handle other errors
    return res.status(500).json({
        success: false,
        message: "Internal server error",
    });
};
