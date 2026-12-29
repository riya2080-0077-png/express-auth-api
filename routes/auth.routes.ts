import { Router } from "express";

import { registerSchema, loginSchema, updateProfileSchema } from "../validation/auth.validation";

import { validate } from "../middlewares/validate.middleware";

import {
    registerUser,
    loginUser,
    getLoggedInUser,
    updateProfile,
} from "../controller/auth.controller";

import { authenticateUser } from "../middlewares/auth.middleware";
import { loginLimiter } from "../middlewares/rateLimit.middleware";

const router = Router();

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Register a new user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *             properties:
 *               name:
 *                 type: string
 *                 example: Test User
 *               email:
 *                 type: string
 *                 example: test@example.com
 *               password:
 *                 type: string
 *                 example: Test@12345
 *     responses:
 *       201:
 *         description: User registered successfully
 *       400:
 *         description: Validation error
 */
router.post("/register", validate(registerSchema), registerUser);

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Authentication]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: test@example.com
 *               password:
 *                 type: string
 *                 example: Test@12345
 *     responses:
 *       200:
 *         description: Login successful
 *       401:
 *         description: Invalid credentials
 *       429:
 *         description: Too many login attempts
 */
router.post("/login", loginLimiter, validate(loginSchema), loginUser);

/**
 * @swagger
 * /api/auth/loggedInUser:
 *   get:
 *     summary: Get logged-in user details
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Logged-in user details
 *       401:
 *         description: Unauthorized
 */
router.get("/loggedInUser", authenticateUser, getLoggedInUser);

/**
 * @swagger
 * /api/auth/updateProfile:
 *   patch:
 *     summary: Update logged-in user's profile
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *                 example: Updated Name
 *     responses:
 *       200:
 *         description: Profile updated successfully
 *       401:
 *         description: Unauthorized
 */
router.patch("/updateProfile", authenticateUser, validate(updateProfileSchema), updateProfile);

export default router;
