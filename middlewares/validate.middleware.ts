import { Request, Response, NextFunction } from "express"; // client bata auni jania ni next rote ma laod garni function ho
import { ZodSchema } from "zod";

export const validate = (schema: ZodSchema) => {
    return (req: Request, res: Response, next: NextFunction) => {
        const result = schema.safeParse(req.body);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                message: "Validation errors",
                error: "Invalid request payload",
                validationErrors: result.error.issues.map((issue) => ({
                    path: issue.path.join("."),
                    message: issue.message,
                })),
            });
        }

        req.body = result.data;

        next();
    };
};
