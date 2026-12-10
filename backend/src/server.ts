import "dotenv/config";
import { createServer, type Server } from "node:http";
import { env } from "./config/env.js";
import { app } from "./app.js";
import { connectDB, disconnectDB } from "./config/database.js";
import { logger } from "./config/pino.js";

const port = env.PORT;

async function closeServer(server: Server): Promise<void> {
  await new Promise<void>((resolve, reject) => {
    server.close((error) => {
      if (error) {
        reject(error);
      } else {
        resolve();
      }
    });
    server.closeIdleConnections();
  });
}

async function startServer(): Promise<Server> {
  await connectDB();

  const server = createServer(app);
  await new Promise<void>((resolve, reject) => {
    server.once("error", reject);
    server.listen(port, () => {
      server.off("error", reject);
      resolve();
    });
  });

  logger.info(
    {
      port,
      environment: env.NODE_ENV,
      apiUrl: `http://localhost:${port}/api/v1`,
    },
    "UI Studio backend listening"
  );
  return server;
}

let server: Server | undefined;
let shutdownPromise: Promise<void> | undefined;

async function shutdown(signal: NodeJS.Signals): Promise<void> {
  if (shutdownPromise) {
    return shutdownPromise;
  }

  shutdownPromise = (async () => {
    logger.info({ signal }, "Shutting down backend");
    try {
      if (server?.listening) {
        await closeServer(server);
      }
      await disconnectDB();
      logger.info("Backend shutdown complete");
    } catch (error) {
      logger.error(
        {
          errorType: error instanceof Error ? error.name : typeof error,
        },
        "Backend shutdown failed"
      );
      process.exitCode = 1;
    }
  })();
  return shutdownPromise;
}

process.once("SIGINT", () => void shutdown("SIGINT"));
process.once("SIGTERM", () => void shutdown("SIGTERM"));

try {
  server = await startServer();
} catch (error) {
  logger.fatal(
    {
      message:
        error instanceof Error ? error.message : "Unknown startup error",
    },
    "Failed to start backend"
  );
  try {
    await disconnectDB();
  } catch {
    logger.error("Database cleanup after startup failure failed");
  }
  process.exitCode = 1;
}
