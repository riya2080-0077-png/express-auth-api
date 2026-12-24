import { Router } from "express";
import { registerSchema, loginSchema } from "../validation/auth.validation";
import { validate } from "../middlewares/validate.middleware";
import {registerUser, loginUser, getLoggedInUser} from "../controller/auth.controller";
import { authenticateUser } from "../middlewares/auth.middleware";

const router = Router();

router.post(
    "/register",
    validate(registerSchema),
    registerUser
);

// Login route
router.post(
    "/login",
    validate(loginSchema),
    loginUser
);

// Logged-in user route
router.get(
    "/loggedInUser",
    authenticateUser,
    getLoggedInUser
);

export default router;
