import path from "path";

const decodeFilename = (originalName: string): string => {
    return Buffer.from(originalName, "latin1").toString("utf8");
};

export const getCleanName = (originalName: string): string => {
    const decodedName = decodeFilename(originalName);
    const extension = path.extname(decodedName).toLowerCase();

    const nameWithoutExtension = path
        .basename(decodedName, path.extname(decodedName))
        .normalize("NFC")
        .replace(/[^\p{L}\p{M}\p{N}_-]/gu, "_")
        .replace(/_+/g, "_")
        .replace(/^_+|_+$/g, "");

    const safeName = nameWithoutExtension || "file";

    return `${safeName}${extension}`;
};

export const getDisplayName = (originalName: string): string => {
    return path.basename(decodeFilename(originalName)).normalize("NFC");
};
