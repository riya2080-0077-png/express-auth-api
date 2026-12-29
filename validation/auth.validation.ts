import { z } from "zod";

// Register validation schema
export const registerSchema = z.object({
    name: z.string().min(1, "Name is required"),

    email: z.string().email("Please enter a valid email address"),

    password: z
        .string()
        .min(8, "Password must be at least 8 characters long")
        .max(72, "Password must not exceed 72 characters")
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= 72,
            "Password must not exceed 72 bytes"
        ),
});

// Login validation schema
export const loginSchema = z.object({
    email: z.string().email("Please enter a valid email"),

    password: z
        .string()
        .min(1, "Password is required")
        .max(72, "Password must not exceed 72 characters")
        .refine(
            (password) => Buffer.byteLength(password, "utf8") <= 72,
            "Password must not exceed 72 bytes"
        ),
});

export const updateProfileSchema = z.object({
    name: z.string().trim().min(2).max(50),
});
