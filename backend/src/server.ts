import "dotenv/config";
import { createServer, type Server } from "node:http";
import { app } from "./app.js";
import { connectDB, disconnectDB } from "./config/database.js";
import { logger } from "./config/pino.js";

const port = Number.parseInt(process.env.PORT ?? "3001", 10);
if (!Number.isInteger(port) || port < 1 || port > 65535) {
  throw new Error(`Invalid PORT value: ${process.env.PORT}`);
}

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
      environment: process.env.NODE_ENV ?? "development",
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
      logger.error({ err: error }, "Backend shutdown failed");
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
  logger.fatal({ err: error }, "Failed to start backend");
  await disconnectDB();
  process.exitCode = 1;
}
