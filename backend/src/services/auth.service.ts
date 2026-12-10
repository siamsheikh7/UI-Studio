import { createHash, randomUUID, timingSafeEqual } from "node:crypto";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { Types } from "mongoose";
import { env } from "../config/env.js";
import { AppError } from "../middlewares/errorHandler.js";
import User, { type UserDocument } from "../models/user.model.js";

const issuer = "ui-studio";
const audience = "ui-studio-api";
const bcryptRounds = 12;

export const refreshCookieName = "ui_studio_refresh_token";

export interface PublicUser {
  id: string;
  name: string;
  email: string;
  avatar: string | null;
  role: "user" | "admin";
  isEmailVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export interface IssuedTokens {
  accessToken: string;
  refreshToken: string;
}

export interface VerifiedToken {
  userId: string;
}

export function getTokenLifetimes(): {
  accessSeconds: number;
  refreshSeconds: number;
} {
  return {
    accessSeconds: durationToSeconds(env.ACCESS_TOKEN_EXPIRES_IN),
    refreshSeconds: durationToSeconds(env.REFRESH_TOKEN_EXPIRES_IN),
  };
}

export function getRefreshCookieOptions() {
  return {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: "lax" as const,
    path: "/api/v1/auth",
    maxAge: getTokenLifetimes().refreshSeconds * 1000,
  };
}

export function getClearRefreshCookieOptions() {
  const { maxAge: _maxAge, ...options } = getRefreshCookieOptions();
  return options;
}

export async function registerUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<PublicUser> {
  const passwordHash = await bcrypt.hash(input.password, bcryptRounds);
  try {
    const user = await User.create({
      name: input.name,
      email: input.email,
      passwordHash,
    });
    return toPublicUser(user);
  } catch (error) {
    if (isDuplicateKeyError(error)) {
      throw new AppError("An account with this email already exists", 409);
    }
    if (error instanceof Error && error.name === "ValidationError") {
      throw new AppError("Registration data is invalid", 400);
    }
    throw error;
  }
}

export async function loginUser(
  email: string,
  password: string
): Promise<{ user: PublicUser } & IssuedTokens> {
  const user = await User.findOne({ email }).select("+passwordHash");
  if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
    throw new AppError("Invalid email or password", 401);
  }

  const tokens = issueTokens(user.id);
  await User.updateOne(
    { _id: user._id },
    { $set: { refreshTokenHash: hashToken(tokens.refreshToken) } }
  );
  return { user: toPublicUser(user), ...tokens };
}

export async function rotateRefreshToken(
  token: string
): Promise<{ user: PublicUser } & IssuedTokens> {
  const verified = verifyToken(token, getRefreshSecret(), "refresh");
  const presentedHash = hashToken(token);
  const user = await User.findById(verified.userId).select(
    "+refreshTokenHash"
  );

  if (
    !user?.refreshTokenHash ||
    !safeHashEquals(presentedHash, user.refreshTokenHash)
  ) {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  const tokens = issueTokens(user.id);
  const rotated = await User.findOneAndUpdate(
    { _id: user._id, refreshTokenHash: user.refreshTokenHash },
    { $set: { refreshTokenHash: hashToken(tokens.refreshToken) } },
    { new: true }
  );
  if (!rotated) {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  return { user: toPublicUser(rotated), ...tokens };
}

export async function logoutUser(token: string | undefined): Promise<void> {
  if (!token) {
    return;
  }

  try {
    const verified = verifyToken(token, getRefreshSecret(), "refresh", true);
    const tokenHash = hashToken(token);
    await User.updateOne(
      { _id: verified.userId, refreshTokenHash: tokenHash },
      { $unset: { refreshTokenHash: 1 } }
    );
  } catch (error) {
    if (error instanceof AppError) {
      return;
    }
    throw error;
  }
}

export async function updateUserProfile(
  userId: string,
  changes: { name?: string; avatar?: string | null }
): Promise<PublicUser> {
  const update: Record<string, unknown> = {};
  if (changes.name !== undefined) {
    update.name = changes.name;
  }
  if (changes.avatar === null) {
    update.$unset = { avatar: 1 };
  } else if (changes.avatar !== undefined) {
    update.avatar = changes.avatar;
  }

  const user = await User.findByIdAndUpdate(userId, update, {
    new: true,
    runValidators: true,
  });
  if (!user) {
    throw new AppError("User not found", 404);
  }
  return toPublicUser(user);
}

export async function changeUserPassword(
  userId: string,
  currentPassword: string,
  newPassword: string
): Promise<void> {
  const user = await User.findById(userId).select("+passwordHash");
  if (!user || !(await bcrypt.compare(currentPassword, user.passwordHash))) {
    throw new AppError("Current password is incorrect", 401);
  }

  const passwordHash = await bcrypt.hash(newPassword, bcryptRounds);
  const result = await User.updateOne(
    { _id: user._id, passwordHash: user.passwordHash },
    {
      $set: { passwordHash },
      $unset: { refreshTokenHash: 1 },
    }
  );
  if (result.modifiedCount !== 1) {
    throw new AppError("Password could not be changed; please retry", 409);
  }
}

export async function getUserById(userId: string): Promise<PublicUser> {
  const user = await User.findById(userId);
  if (!user) {
    throw new AppError("Authentication required", 401);
  }
  return toPublicUser(user);
}

export function verifyAccessToken(token: string): VerifiedToken {
  return verifyToken(token, getAccessSecret(), "access");
}

function issueTokens(userId: string): IssuedTokens {
  const { accessSeconds, refreshSeconds } = getTokenLifetimes();
  const commonClaims = {
    sub: userId,
    iss: issuer,
    aud: audience,
  };

  return {
    accessToken: jwt.sign(
      { ...commonClaims, tokenUse: "access", jti: randomUUID() },
      getAccessSecret(),
      { algorithm: "HS256", expiresIn: accessSeconds }
    ),
    refreshToken: jwt.sign(
      { ...commonClaims, tokenUse: "refresh", jti: randomUUID() },
      getRefreshSecret(),
      { algorithm: "HS256", expiresIn: refreshSeconds }
    ),
  };
}

function verifyToken(
  token: string,
  secret: string,
  tokenUse: "access" | "refresh",
  allowExpired = false
): VerifiedToken {
  try {
    const payload = jwt.verify(token, secret, {
      algorithms: ["HS256"],
      issuer,
      audience,
      ignoreExpiration: allowExpired,
    });
    if (
      typeof payload === "string" ||
      payload.tokenUse !== tokenUse ||
      typeof payload.sub !== "string" ||
      !Types.ObjectId.isValid(payload.sub)
    ) {
      throw new Error("Invalid token claims");
    }
    return { userId: payload.sub };
  } catch {
    throw new AppError(
      tokenUse === "access"
        ? "Authentication required"
        : "Invalid or expired refresh token",
      401
    );
  }
}

function toPublicUser(user: UserDocument): PublicUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    avatar: user.avatar ?? null,
    role: user.role,
    isEmailVerified: user.isEmailVerified,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };
}

function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

function safeHashEquals(left: string, right: string): boolean {
  const leftBuffer = Buffer.from(left, "hex");
  const rightBuffer = Buffer.from(right, "hex");
  return (
    leftBuffer.length === rightBuffer.length &&
    leftBuffer.length > 0 &&
    timingSafeEqual(leftBuffer, rightBuffer)
  );
}

function getAccessSecret(): string {
  const secret = env.JWT_ACCESS_SECRET;
  if (!secret || secret.length < 32) {
    throw new AppError(
      "Authentication is unavailable; configure JWT_ACCESS_SECRET",
      503
    );
  }
  return secret;
}

function getRefreshSecret(): string {
  const secret = env.JWT_REFRESH_SECRET;
  if (!secret || secret.length < 32) {
    throw new AppError(
      "Authentication is unavailable; configure JWT_REFRESH_SECRET",
      503
    );
  }
  if (secret === env.JWT_ACCESS_SECRET) {
    throw new AppError(
      "Authentication is unavailable; configure distinct JWT secrets",
      503
    );
  }
  return secret;
}

function durationToSeconds(value: string): number {
  const match = /^([1-9]\d{0,7})(s|m|h|d)$/.exec(value);
  if (!match) {
    throw new AppError("Authentication token lifetime is misconfigured", 503);
  }
  const unitSeconds: Record<string, number> = {
    s: 1,
    m: 60,
    h: 60 * 60,
    d: 24 * 60 * 60,
  };
  return Number(match[1]) * unitSeconds[match[2]];
}

function isDuplicateKeyError(error: unknown): boolean {
  return (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === 11000
  );
}

