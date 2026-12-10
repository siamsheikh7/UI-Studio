import mongoose from "mongoose";
import { env } from "./env.js";
import { logger } from "./pino.js";

export type DatabaseStatus = "connected" | "connecting" | "disconnected";

export interface DatabaseConnectionStatus {
  status: DatabaseStatus;
  configured: boolean;
}

const connectionOptions = {
  serverSelectionTimeoutMS: 10_000,
  connectTimeoutMS: 10_000,
  socketTimeoutMS: 45_000,
};

let connectionAttempt: Promise<void> | undefined;

mongoose.connection.on("connected", () => {
  logger.info("MongoDB connection established");
});

mongoose.connection.on("reconnected", () => {
  logger.info("MongoDB connection restored");
});

mongoose.connection.on("disconnected", () => {
  logger.warn("MongoDB connection lost");
});

mongoose.connection.on("error", (error: unknown) => {
  logger.error(
    { category: classifyConnectionError(error) },
    "MongoDB connection error"
  );
});

export function getDatabaseStatus(): DatabaseConnectionStatus {
  const readyState = mongoose.connection.readyState;
  const status: DatabaseStatus =
    readyState === 1
      ? "connected"
      : readyState === 2
        ? "connecting"
        : "disconnected";

  return {
    status,
    configured: Boolean(env.MONGODB_URI),
  };
}

export function isDbEnabled(): boolean {
  return getDatabaseStatus().status === "connected";
}

export function connectDB(): Promise<void> {
  if (isDbEnabled()) {
    return Promise.resolve();
  }
  if (connectionAttempt) {
    return connectionAttempt;
  }

  const uri = env.MONGODB_URI;
  if (!uri) {
    if (env.NODE_ENV === "production") {
      return Promise.reject(
        new Error("MongoDB is required in production but MONGODB_URI is unset")
      );
    }

    logger.warn(
      "MongoDB is not configured; database-dependent features are unavailable"
    );
    return Promise.resolve();
  }

  connectionAttempt = mongoose
    .connect(uri, connectionOptions)
    .then(() => undefined)
    .catch((error: unknown) => {
      const category = classifyConnectionError(error);
      logger.error({ category }, "MongoDB connection attempt failed");
      throw new Error(`MongoDB connection failed (${category})`);
    })
    .finally(() => {
      connectionAttempt = undefined;
    });

  return connectionAttempt;
}

export async function disconnectDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (connectionAttempt) {
    await connectionAttempt.catch(() => undefined);
  }
}

function classifyConnectionError(error: unknown): string {
  const causes: unknown[] = [];
  let current = error;
  while (current && !causes.includes(current)) {
    causes.push(current);
    current =
      typeof current === "object" && current !== null && "cause" in current
        ? current.cause
        : undefined;
  }

  const descriptions = causes.map((cause) => {
    if (typeof cause !== "object" || cause === null) {
      return "";
    }
    const record = cause as {
      name?: unknown;
      code?: unknown;
      message?: unknown;
    };
    return [
      typeof record.name === "string" ? record.name : "",
      typeof record.code === "string" || typeof record.code === "number"
        ? String(record.code)
        : "",
      typeof record.message === "string" ? record.message : "",
    ]
      .join(" ")
      .toLowerCase();
  });
  const details = descriptions.join(" ");

  if (/authentication failed|bad auth|auth failed|code 18|code 8000/.test(details)) {
    return "authentication failure";
  }
  if (/enotfound|eai_again|querysrv|dns/.test(details)) {
    return "DNS resolution failure";
  }
  if (/tls|ssl|certificate|cert_/.test(details)) {
    return "TLS/SSL error";
  }
  if (/mongoparseerror|invalid scheme|invalid connection string/.test(details)) {
    return "incorrect MongoDB URI";
  }
  if (/etimedout|server selection timed out|timed out|timeout/.test(details)) {
    return "server timeout or network access restriction";
  }
  if (/econnrefused|mongonetworkerror|server selection error|connection refused/.test(details)) {
    return "MongoDB service unavailable or network access restricted";
  }

  return "connection configuration or network error";
}

export default connectDB;
