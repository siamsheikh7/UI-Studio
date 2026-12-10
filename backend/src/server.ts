import "dotenv/config";
import { app } from "./app";
import { connectDB } from "./config/database";

const PORT = parseInt(process.env.PORT || "3000", 10);

let server;

async function startServer() {
  try {
    await connectDB();

    server = app.listen(PORT, () => {
      console.log(`🚀 UI Studio Backend running on port ${PORT}`);
      console.log(`📍 Environment: ${process.env.NODE_ENV || "development"}`);
      console.log(`🔗 API URL: http://localhost:${PORT}/api/v1`);
      console.log(`💚 Health: http://localhost:${PORT}/api/v1/health`);
      console.log(`📚 API Docs: http://localhost:${PORT}/api/v1/health`);
    });
  } catch (error) {
    console.error("❌ Failed to start server:", error);
    process.exit(1);
  }
}

startServer();

// Graceful shutdown
process.on("SIGTERM", async () => {
  console.log("🛑 SIGTERM received. Shutting down gracefully...");
  if (server) {
    server.close(() => {
      console.log("🔌 Server closed");
      disconnectDB().then(() => {
        console.log("💾 Database disconnected");
        process.exit(0);
      });
    });
  }
  process.exit(1);
});

process.on("SIGINT", async () => {
  console.log("🛑 SIGINT received. Shutting down gracefully...");
  if (server) {
    server.close(() => {
      console.log("🔌 Server closed");
      disconnectDB().then(() => {
        console.log("💾 Database disconnected");
        process.exit(0);
      });
    });
  }
  process.exit(1);
});
