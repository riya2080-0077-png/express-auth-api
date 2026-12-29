import { Request, Response } from "express";
import User from "../models/user.model";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

export const registerUser = async (req: Request, res: Response) => {
    try {
        const { name, email, password } = req.body;

        const existingUser = await User.findOne({ email });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Error processing request",
                error: "User already exists",
            });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const newUser = await User.create({
            name,
            email,
            password: hashedPassword,
        });

        return res.status(201).json({
            success: true,
            message: "Request processed successfully",
            data: {
                id: newUser._id,
                name: newUser.name,
                email: newUser.email,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error processing request",
            error: "Internal server error",
        });
    }
};

export const loginUser = async (req: Request, res: Response) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });

        if (!user) {
            return res.status(401).json({
                success: false,
                message: "Error processing request",
                error: "Invalid email or password",
            });
        }

        const isPasswordValid = await bcrypt.compare(password, user.password);

        if (!isPasswordValid) {
            return res.status(401).json({
                success: false,
                message: "Error processing request",
                error: "Invalid email or password",
            });
        }

        const jwtSecret = process.env.JWT_SECRET;

        if (!jwtSecret) {
            console.error("JWT_SECRET is not configured");

            return res.status(500).json({
                success: false,
                message: "Internal server error",
            });
        }

        const token = jwt.sign({ userId: user._id.toString() }, jwtSecret, {
            expiresIn: "1d",
            algorithm: "HS256",
        });

        return res.status(200).json({
            success: true,
            message: "Request processed successfully",
            data: {
                id: user._id,
                name: user.name,
                email: user.email,
                token,
            },
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error processing request",
            error: "Internal server error",
        });
    }
};

export const getLoggedInUser = async (req: Request, res: Response) => {
    try {
        const user = await User.findById(req.userId).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Error processing request",
                error: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Request processed successfully",
            data: user,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error processing request",
            error: "Internal server error",
        });
    }
};

// Update logged-in user's profile
export const updateProfile = async (req: Request, res: Response) => {
    try {
        const { name } = req.body;

        const user = await User.findByIdAndUpdate(
            req.userId,
            { name },
            { new: true, runValidators: true }
        ).select("-password");

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Error processing request",
                error: "User not found",
            });
        }

        return res.status(200).json({
            success: true,
            message: "Profile updated successfully",
            data: user,
        });
    } catch (error) {
        return res.status(500).json({
            success: false,
            message: "Error processing request",
            error: "Internal server error",
        });
    }
};
