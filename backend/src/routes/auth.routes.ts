import { Router, Request, Response } from "express";
import { asyncHandler } from "../middlewares/errorHandler";
import { body } from "express-validator";

const router = Router();

// Validation middleware
const validateRegister = [
  body("name").trim().notEmpty().withMessage("Name is required"),
  body("email").trim().isEmail().withMessage("Valid email is required"),
  body("password").isLength({ min: 8 }).withMessage("Password must be at least 8 characters"),
  body("confirmPassword").custom((value, { req }) => value === req.body.password).withMessage("Passwords do not match"),
];

const validateLogin = [
  body("email").trim().isEmail().withMessage("Valid email is required"),
  body("password").exists().withMessage("Password is required"),
];

// Register route
router.post(
  "/register",
  validateRegister,
  asyncHandler(async (req: Request, res: Response) => {
    const { name, email, password } = req.body;

    // TODO: Check if user exists, hash password, create user
    // For now, return success
    res.status(201).json({
      status: "success",
      message: "User registered successfully (simulated)",
      user: {
        id: "user_123",
        name,
        email,
        createdAt: new Date().toISOString(),
      },
    });
  })
);

// Login route
router.post(
  "/login",
  validateLogin,
  asyncHandler(async (req: Request, res: Response) => {
    const { email, password } = req.body;

    // TODO: Validate credentials, generate JWT
    // For now, return success
    res.json({
      status: "success",
      message: "User logged in successfully (simulated)",
      token: "jwt_token_simulated",
      user: {
        id: "user_123",
        email,
      },
    });
  })
);

// Logout route
router.post(
  "/logout",
  asyncHandler(async (req: Request, res: Response) => {
    // TODO: Clear JWT cookie
    res.json({
      status: "success",
      message: "User logged out successfully",
    });
  })
);

export default router;
