import { Router, type Response } from "express";
import rateLimit from "express-rate-limit";
import { z } from "zod";
import { isDbEnabled } from "../config/database.js";
import { authenticate } from "../middlewares/authenticate.js";
import { AppError, asyncHandler } from "../middlewares/errorHandler.js";
import { validateBody } from "../middlewares/validation.js";
import {
  changeUserPassword,
  getClearRefreshCookieOptions,
  getRefreshCookieOptions,
  getTokenLifetimes,
  getUserById,
  loginUser,
  logoutUser,
  refreshCookieName,
  registerUser,
  rotateRefreshToken,
  updateUserProfile,
} from "../services/auth.service.js";

const router = Router();

const registerSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    email: z.string().trim().email().max(254).toLowerCase(),
    password: z
      .string()
      .min(12, "Password must be at least 12 characters")
      .refine(
        (password) => Buffer.byteLength(password, "utf8") <= 72,
        "Password must be at most 72 UTF-8 bytes"
      ),
    confirmPassword: z.string().optional(),
  })
  .strict()
  .refine(
    ({ password, confirmPassword }) =>
      confirmPassword === undefined || password === confirmPassword,
    {
      message: "Passwords do not match",
      path: ["confirmPassword"],
    }
  );

const loginSchema = z
  .object({
    email: z.string().trim().email().max(254).toLowerCase(),
    password: z.string().min(1).max(72),
  })
  .strict();

const profileSchema = z
  .object({
    name: z.string().trim().min(1).max(120).optional(),
    avatar: z
      .string()
      .trim()
      .max(2048)
      .url()
      .refine((value) => {
        try {
          const protocol = new URL(value).protocol;
          return protocol === "https:" || protocol === "http:";
        } catch {
          return false;
        }
      }, "Avatar must use HTTP or HTTPS")
      .nullable()
      .optional(),
  })
  .strict()
  .refine((value) => Object.keys(value).length > 0, {
    message: "At least one profile field is required",
  });

const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1).max(72),
    newPassword: z
      .string()
      .min(12, "Password must be at least 12 characters")
      .refine(
        (password) => Buffer.byteLength(password, "utf8") <= 72,
        "Password must be at most 72 UTF-8 bytes"
      ),
  })
  .strict()
  .refine(
    ({ currentPassword, newPassword }) => currentPassword !== newPassword,
    {
      message: "New password must differ from the current password",
      path: ["newPassword"],
    }
  );

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: "fail", message: "Too many registration attempts" },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: true,
  legacyHeaders: false,
  skipSuccessfulRequests: true,
  message: { status: "fail", message: "Too many login attempts" },
});

const refreshLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: { status: "fail", message: "Too many refresh attempts" },
});

function requireDatabase(): void {
  if (!isDbEnabled()) {
    throw new AppError("Authentication database is unavailable", 503);
  }
}

function setRefreshCookie(
  res: Response,
  token: string
): void {
  res.cookie(refreshCookieName, token, getRefreshCookieOptions());
}

router.post(
  "/register",
  registerLimiter,
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    requireDatabase();
    const user = await registerUser(req.body);
    res.status(201).json({
      status: "success",
      message: "User registered successfully",
      data: { user },
    });
  })
);

router.post(
  "/login",
  loginLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    requireDatabase();
    const { user, accessToken, refreshToken } = await loginUser(
      req.body.email,
      req.body.password
    );
    setRefreshCookie(res, refreshToken);
    res.json({
      status: "success",
      message: "User logged in successfully",
      data: {
        user,
        accessToken,
        accessTokenExpiresIn: getTokenLifetimes().accessSeconds,
      },
    });
  })
);

router.post(
  "/refresh",
  refreshLimiter,
  asyncHandler(async (req, res) => {
    requireDatabase();
    const refreshToken: unknown = req.cookies?.[refreshCookieName];
    if (typeof refreshToken !== "string" || !refreshToken) {
      throw new AppError("Invalid or expired refresh token", 401);
    }

    const { user, accessToken, refreshToken: rotatedToken } =
      await rotateRefreshToken(refreshToken);
    setRefreshCookie(res, rotatedToken);
    res.json({
      status: "success",
      message: "Tokens refreshed successfully",
      data: {
        user,
        accessToken,
        accessTokenExpiresIn: getTokenLifetimes().accessSeconds,
      },
    });
  })
);

router.post(
  "/logout",
  asyncHandler(async (req, res) => {
    requireDatabase();
    const refreshToken: unknown = req.cookies?.[refreshCookieName];
    await logoutUser(
      typeof refreshToken === "string" ? refreshToken : undefined
    );
    res.clearCookie(refreshCookieName, getClearRefreshCookieOptions());
    res.json({
      status: "success",
      message: "User logged out successfully",
      data: null,
    });
  })
);

router.get(
  "/me",
  authenticate,
  asyncHandler(async (req, res) => {
    requireDatabase();
    const user = await getUserById(req.auth!.userId);
    res.json({ status: "success", data: { user } });
  })
);

router.patch(
  "/profile",
  authenticate,
  validateBody(profileSchema),
  asyncHandler(async (req, res) => {
    requireDatabase();
    const user = await updateUserProfile(req.auth!.userId, req.body);
    res.json({
      status: "success",
      message: "Profile updated successfully",
      data: { user },
    });
  })
);

router.patch(
  "/change-password",
  authenticate,
  validateBody(changePasswordSchema),
  asyncHandler(async (req, res) => {
    requireDatabase();
    await changeUserPassword(
      req.auth!.userId,
      req.body.currentPassword,
      req.body.newPassword
    );
    res.clearCookie(refreshCookieName, getClearRefreshCookieOptions());
    res.json({
      status: "success",
      message: "Password changed successfully",
      data: null,
    });
  })
);

export default router;
