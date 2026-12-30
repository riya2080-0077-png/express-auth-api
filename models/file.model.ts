import mongoose, { Schema, Document } from "mongoose";
import { ImageCategory } from "../services/gemini.service";

export interface IFile extends Document {
    userId: string;
    filename: string;
    cleanName: string;
    displayName: string;
    mimeType: string;
    size: number;
    category: ImageCategory;
    isDeleted: boolean;
    uploadedAt: Date;
}

const fileCategories: ImageCategory[] = [
    "People",
    "Animals",
    "Nature",
    "Food",
    "Vehicles",
    "Buildings",
    "Technology",
    "Documents",
    "Screenshots",
    "Art",
    "Products",
    "Sports",
    "Medical",
    "Memes",
    "Diagrams",
    "Plants",
    "Fashion",
    "Events",
    "Religious",
    "Other",
];

const fileSchema = new Schema<IFile>(
    {
        userId: {
            type: String,
            required: true,
            index: true,
        },
        filename: {
            type: String,
            required: true,
        },
        cleanName: {
            type: String,
            required: true,
        },
        displayName: {
            type: String,
            required: true,
        },
        mimeType: {
            type: String,
            required: true,
        },
        size: {
            type: Number,
            required: true,
        },
        category: {
            type: String,
            enum: fileCategories,
            default: "Other",
        },
        isDeleted: {
            type: Boolean,
            default: false,
        },
    },
    {
        timestamps: { createdAt: "uploadedAt", updatedAt: true },
    }
);

const File = mongoose.model<IFile>("File", fileSchema);

export default File;
