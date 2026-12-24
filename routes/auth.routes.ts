import { Router } from "express";
import { registerSchema, loginSchema } from "../validation/auth.validation";
import { validate } from "../middlewares/validate.middleware";
import { registerUser, loginUser} from "../controller/auth.controller";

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

export default router;
