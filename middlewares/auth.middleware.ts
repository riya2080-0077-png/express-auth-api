import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";

export const authenticateUser = (req: Request, res: Response, next: NextFunction) => {
    try {
        const authHeader = req.headers.authorization;

        // Check authorization header
        if (!authHeader || !authHeader.startsWith("Bearer ")) {
            return res.status(401).json({
                success: false,
                message: "Error processing request",
                error: "Access token is required",
            });
        }

        // Extract token
        const token = authHeader.slice(7).trim();

        if (!token || token.split(" ").length !== 1) {
            return res.status(401).json({
                success: false,
                message: "Error processing request",
                error: "Invalid authorization format",
            });
        }

        // Check JWT secret
        const jwtSecret = process.env.JWT_SECRET;

        if (!jwtSecret) {
            console.error("JWT_SECRET is not configured");

            return res.status(500).json({
                success: false,
                message: "Internal server error",
                error: "Authentication configuration error",
            });
        }

        // Verify token with a specific algorithm
        const decoded = jwt.verify(token, jwtSecret, {
            algorithms: ["HS256"],
        });

        // Validate token payload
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
