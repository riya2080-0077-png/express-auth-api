import express from "express";
import authRoutes from "./routes/auth.routes";
import fileRoutes from "./routes/file.routes";
import { errorHandler } from "./middlewares/error.middleware";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger";
import helmet from "helmet";
import cors from "cors";

const app = express();
app.set("trust proxy", 1);

app.use(helmet());

app.use(express.json({ limit: "10kb" }));

app.use(
    cors({
        origin: [
            "http://localhost:3000",
            "http://localhost:5173",
            "https://express-auth-api-2.onrender.com",
        ],
        methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
        allowedHeaders: ["Content-Type", "Authorization"],
    })
);

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req, res) => {
    res.send("Welcome to Express Auth API!");
});

app.use("/api/auth", authRoutes);

app.use("/api/file", fileRoutes);

app.use(errorHandler);

export default app;
