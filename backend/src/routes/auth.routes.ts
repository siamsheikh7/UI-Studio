import { Router } from "express";
import { z } from "zod";
import { asyncHandler } from "../middlewares/errorHandler.js";
import { validateBody } from "../middlewares/validation.js";

const router = Router();

const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required"),
    email: z.string().trim().email("Valid email is required"),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required"),
  password: z.string().min(1, "Password is required"),
});

router.post(
  "/register",
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const { name, email } = req.body as z.infer<typeof registerSchema>;
    res.status(201).json({
      status: "success",
      message: "User registration is not configured yet",
      user: {
        id: "user_123",
        name,
        email,
        createdAt: new Date().toISOString(),
      },
    });
  })
);

router.post(
  "/login",
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email } = req.body as z.infer<typeof loginSchema>;
    res.status(501).json({
      status: "error",
      message: "Authentication is not configured yet",
      user: { id: "user_123", email },
    });
  })
);

router.post(
  "/logout",
  asyncHandler(async (_req, res) => {
    res.json({
      status: "success",
      message: "User logged out successfully",
    });
  })
);

export default router;
