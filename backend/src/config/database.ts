import mongoose from "mongoose";
import { logger } from "./pino.js";

let connectionDisabled = false;

export async function connectDB(): Promise<void> {
  if (mongoose.connection.readyState === 1 || connectionDisabled) {
    return;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    connectionDisabled = true;
    logger.warn(
      "MongoDB URI is not configured; database-backed operations are unavailable"
    );
    return;
  }

  await mongoose.connect(uri);
  logger.info("MongoDB connected");
}

export async function disconnectDB(): Promise<void> {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
    logger.info("MongoDB disconnected");
  }
  connectionDisabled = false;
}

export function isDbEnabled(): boolean {
  return mongoose.connection.readyState === 1;
}

export default connectDB;
