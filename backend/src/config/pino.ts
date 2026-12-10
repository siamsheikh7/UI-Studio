import pino from "pino";
import { pinoHttp } from "pino-http";

const isDevelopment = process.env.NODE_ENV !== "production";

export const logger = pino({
  level: isDevelopment ? "debug" : "info",
  timestamp: pino.stdTimeFunctions.isoTime,
  serializers: {
    err: pino.stdSerializers.err,
  },
  redact: {
    paths: [
      "req.headers.authorization",
      "req.headers.cookie",
      "req.headers.x-api-key",
      "res.headers['set-cookie']",
    ],
    censor: "[REDACTED]",
  },
});

export const pinoHttpInstance = pinoHttp({
  logger,
  level: isDevelopment ? "debug" : "info",
});

export default logger;
