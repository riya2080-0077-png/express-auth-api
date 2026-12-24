import express from "express";
import authRoutes from "./routes/auth.routes"; // Importing the auth routes 

const app = express();  //creating  express application where app variable represent our application 

app.use(express.json()); // Middleware to parse JSON bodies



//making get route for home page 
app.get("/", (req, res) => {
    res.send("Welcome to Express Auth API!"); // Send a response for the root route
});

//making authenticatin route 
app.use("/api/auth", authRoutes); // Use the auth routes for /api/auth path

export default app;// Export the express application


