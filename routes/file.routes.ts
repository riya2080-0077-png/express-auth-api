import { Router } from "express";
import upload from "../config/multer";
import { uploadFile, getAllFiles, downloadFile, deleteFile } from "../controller/file.controller";
import { authenticateUser } from "../middlewares/auth.middleware";

const router = Router();

// All file routes require authentication
router.use(authenticateUser);

// Upload file
router.post("/", upload.single("file"), uploadFile);

// Get all files
router.get("/", getAllFiles);

// Download file
router.get("/:filename", downloadFile);

// Delete file
router.delete("/:filename", deleteFile);

export default router;
