import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const authenticateUser = (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Error processing request",
                error: "Access token is required",
            });
        }

        const token = authHeader.split(" ")[1];

        const decoded = jwt.verify(token, process.env.JWT_SECRET as string);

        if (typeof decoded === "string" || typeof decoded.userId !== "string") {
            return res.status(401).json({
                success: false,
                message: "Error processing request",
                error: "Invalid token payload",
            });
        }

        req.userId = decoded.userId;

        next();
    } catch (error) {
        return res.status(401).json({
            success: false,
            message: "Error processing request",
            error: "Invalid or expired token",
        });
    }
};
