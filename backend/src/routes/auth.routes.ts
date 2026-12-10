import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Router } from "express";
import { z } from "zod";
import { isDbEnabled } from "../config/database.js";
import { asyncHandler, AppError } from "../middlewares/errorHandler.js";
import { validateBody } from "../middlewares/validation.js";
import User from "../models/user.model.js";

const router = Router();
const cookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: "/",
};

const registerSchema = z
  .object({
    name: z.string().trim().min(1, "Name is required").max(120),
    email: z.string().trim().email("Valid email is required").toLowerCase(),
    password: z.string().min(8, "Password must be at least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((value) => value.password === value.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

const loginSchema = z.object({
  email: z.string().trim().email("Valid email is required").toLowerCase(),
  password: z.string().min(1, "Password is required"),
});

function getJwtSecret(): string {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new AppError(
      "Authentication is unavailable: configure a JWT_SECRET of at least 32 characters",
      503
    );
  }
  return secret;
}

function requireDatabase(): void {
  if (!isDbEnabled()) {
    throw new AppError(
      "Authentication requires a configured database connection",
      503
    );
  }
}

router.post(
  "/register",
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    requireDatabase();
    const secret = getJwtSecret();
    const { name, email, password } = req.body as z.infer<
      typeof registerSchema
    >;

    try {
      const passwordHash = await bcrypt.hash(password, 12);
      const user = await User.create({ name, email, passwordHash });
      const token = jwt.sign({ sub: user.id }, secret, {
        expiresIn: "7d",
      });

      res.cookie("token", token, {
        ...cookieOptions,
        maxAge: 7 * 24 * 60 * 60 * 1000,
      });
      res.status(201).json({
        status: "success",
        message: "User registered successfully",
        token,
        user: { id: user.id, name: user.name, email: user.email },
      });
    } catch (error) {
      if (
        typeof error === "object" &&
        error !== null &&
        "code" in error &&
        error.code === 11000
      ) {
        throw new AppError("An account with this email already exists", 409);
      }
      throw error;
    }
  })
);

router.post(
  "/login",
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    requireDatabase();
    const { email, password } = req.body as z.infer<typeof loginSchema>;
    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      throw new AppError("Invalid email or password", 401);
    }

    const token = jwt.sign({ sub: user.id }, getJwtSecret(), {
      expiresIn: "7d",
    });
    res.cookie("token", token, {
      ...cookieOptions,
      maxAge: 7 * 24 * 60 * 60 * 1000,
    });
    res.json({
      status: "success",
      message: "User logged in successfully",
      token,
      user: { id: user.id, name: user.name, email: user.email },
    });
  })
);

router.post(
  "/logout",
  asyncHandler(async (_req, res) => {
    res.clearCookie("token", cookieOptions);
    res.json({
      status: "success",
      message: "User logged out successfully",
    });
  })
);

export default router;
