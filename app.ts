import express from "express";
import authRoutes from "./routes/auth.routes"; // Importing the auth routes
import { errorHandler } from "./middlewares/error.middleware";
import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./config/swagger";

const app = express(); //creating  express application where app variable represent our application

app.use(express.json()); // Middleware to parse JSON bodies
// Swagger API Documentation
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

//making get route for home page
app.get("/", (req, res) => {
    res.send("Welcome to Express Auth API!"); // Send a response for the root route
});

//making authenticatin route
app.use("/api/auth", authRoutes); // Use the auth routes for /api/auth path

// Centralized error handling middleware
app.use(errorHandler);

export default app; // Export the express application
