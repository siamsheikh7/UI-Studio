import mongoose from "mongoose";

let isConnected = false;

export async function connectDB(): Promise<void> {
  if (isConnected) {
    return;
  }

  const { MONGODB_URI } = process.env;

  if (!MONGODB_URI) {
    console.log("⚠️  MongoDB URI not configured. Running in database-disabled mode.");
    console.log("    Database operations will be simulated. Configure MONGODB_URI for production use.");
    isConnected = true;
    return;
  }

  try {
    await mongoose.connect(MONGODB_URI);
    isConnected = true;
    console.log("✅ MongoDB connected successfully");
  } catch (error) {
    console.error("❌ MongoDB connection error:", error);
    isConnected = true;
    throw error;
  }
}

export async function disconnectDB(): Promise<void> {
  await mongoose.disconnect();
  isConnected = false;
  console.log("🔌 MongoDB disconnected");
}

// Check if DB is connected
export function isDbEnabled(): boolean {
  return isConnected;
}

export default connectDB;
