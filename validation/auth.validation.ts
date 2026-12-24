import { z } from "zod";
export const registerSchema = z.object({ //z.object le chai object ko structure define garcha
     name: z.string().min(1, "Name is required"),
     email: z.string().email("Please enter a valid email address"),
     password: z.string().min(6, "Password must be at least 6 characters long"),
    });

//login validation schema 
export const loginSchema = z.object({
    email: z.string().email("Please enter a valid email"),
    password: z.string().min(1, "Password is required")
});