import express from "express";
import authRoutes from "./routes/auth.routes";
import fileRoutes from "./routes/file.routes";
import { errorHandler } from "./middlewares/error.middleware";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger";

const app = express();

app.use(express.json());

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

app.get("/", (req, res) => {
    res.send("Welcome to Express Auth API!");
});

app.use("/api/auth", authRoutes);

app.use("/api/file", fileRoutes);

app.use(errorHandler);

export default app;
