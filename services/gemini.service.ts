import fs from "fs";

export type ImageCategory =
    | "People"
    | "Animals"
    | "Nature"
    | "Food"
    | "Vehicles"
    | "Buildings"
    | "Technology"
    | "Documents"
    | "Screenshots"
    | "Art"
    | "Products"
    | "Sports"
    | "Medical"
    | "Memes"
    | "Diagrams"
    | "Plants"
    | "Fashion"
    | "Events"
    | "Religious"
    | "Other";

const imageCategories: ImageCategory[] = [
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

export const categorizeImage = async (
    imagePath: string,
    mimeType: string
): Promise<ImageCategory> => {
    const { GoogleGenAI } = await import("@google/genai");

    const apiKey = process.env.GEMINI_API_KEY;

    if (!apiKey) {
        throw new Error("GEMINI_API_KEY is missing");
    }

    const ai = new GoogleGenAI({ apiKey });

    const imageBase64 = fs.readFileSync(imagePath).toString("base64");

    const response = await ai.models.generateContent({
        model: "gemini-3.5-flash-lite",
        contents: [
            {
                inlineData: {
                    data: imageBase64,
                    mimeType,
                },
            },
            `Analyze this image and select exactly ONE category from:
            ${imageCategories.join(", ")}

            Return only the category name.
            If no category clearly matches, return Other.`,
        ],
    });

    const result = response.text?.trim();

    if (!result || !imageCategories.includes(result as ImageCategory)) {
        return "Other";
    }

    return result as ImageCategory;
};
