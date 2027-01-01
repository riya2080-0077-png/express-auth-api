import { Router } from "express";
import upload from "../config/multer";
import { validateFileContent } from "../middlewares/fileValidation.middleware";
import {
    uploadFile,
    getAllFiles,
    downloadFile,
    deleteFile,
    getTrashFiles,
    restoreFile,
} from "../controller/file.controller";
import { authenticateUser } from "../middlewares/auth.middleware";

const router = Router();

// All file routes require authentication
router.use(authenticateUser);

/**
 * @swagger
 * /api/file:
 *   post:
 *     summary: Upload a file
 *     tags: [File Management]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: File uploaded successfully
 *       400:
 *         description: No file selected
 *       401:
 *         description: Unauthorized
 */

// Upload file
router.post("/", upload.single("file"), validateFileContent, uploadFile);

/**
 * @swagger
 * /api/file:
 *   get:
 *     summary: Get all uploaded files
 *     tags: [File Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Files fetched successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Unable to fetch files
 */

// Get all files
router.get("/", getAllFiles);

/**
 * @swagger
 * /api/file/{filename}:
 *   get:
 *     summary: Download a file
 *     tags: [File Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         description: Name of the file to download
 *     responses:
 *       200:
 *         description: File downloaded successfully
 *         content:
 *           application/octet-stream:
 *             schema:
 *               type: string
 *               format: binary
 *       400:
 *         description: Invalid filename
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: File not found
 *
 *
 *
 */

/**
 * @swagger
 * /api/file/trash:
 *   get:
 *     summary: Get all deleted files (Trash)
 *     tags: [File Management]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Trash files fetched successfully
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Unable to fetch trash files
 */

// Get all trash files
router.get("/trash", getTrashFiles);

/**
 * @swagger
 * /api/file/restore/{filename}:
 *   patch:
 *     summary: Restore a file from Trash
 *     tags: [File Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: File restored successfully
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: File not found in Trash
 *       500:
 *         description: Unable to restore file
 */

// Restore file from Trash
router.patch("/restore/:filename", restoreFile);

// Download file
router.get("/:filename", downloadFile);

/**
 * @swagger
 * /api/file/{filename}:
 *   delete:
 *     summary: Delete an uploaded file
 *     tags: [File Management]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         description: Name of the file to delete
 *     responses:
 *       200:
 *         description: File deleted successfully
 *       400:
 *         description: Invalid filename
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: File not found
 *       500:
 *         description: File deletion failed
 */

// Delete file
router.delete("/:filename", deleteFile);

export default router;
