import * as dotenv from "dotenv";
dotenv.config();

const env = {
  PORT: process.env.PORT || "3000",
  NODE_ENV: process.env.NODE_ENV || "development",
  MONGODB_URI: process.env.MONGODB_URI,
  JWT_SECRET: process.env.JWT_SECRET,
  REDIS_URL: process.env.REDIS_URL,
  AI_PROVIDER: process.env.AI_PROVIDER || "anthropic",
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  GEMINI_API_KEY: process.env.GEMINI_API_KEY,
  ANTHROPIC_API_KEY: process.env.ANTHROPIC_API_KEY,
  STORAGE_PROVIDER: process.env.STORAGE_PROVIDER || "local",
  STORAGE_DIRECTORY: process.env.STORAGE_DIRECTORY || "./uploads",
};

export { env };
