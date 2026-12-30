import path from "path";

export const getCleanName = (originalName: string): string => {
    const extension = path.extname(originalName).toLowerCase();

    const nameWithoutExtension = path
        .basename(originalName, path.extname(originalName))
        .normalize("NFC")
        .replace(/[^\p{L}\p{N}_-]/gu, "_")
        .replace(/_+/g, "_")
        .replace(/^_+|_+$/g, "");

    const safeName = nameWithoutExtension || "file";

    return `${safeName}${extension}`;
};

export const getDisplayName = (originalName: string): string => {
    return path.basename(originalName).normalize("NFC");
};
