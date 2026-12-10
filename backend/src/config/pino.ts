import pino from "pino";
import pretty from "pino-pretty";

const isDevelopment = process.env.NODE_ENV !== "production";

// Logger configuration
const logger = pino({
  level: isDevelopment ? "debug" : "info",
  timestamp: pino.stdTimeFunctions.isoTime,
  ...(isDevelopment && {
    transport: {
      target: "pino-pretty",
      options: {
        translateTime: true,
        colorize: true,
        singleLine: true,
        ignore: "node_modules",
      },
    },
  }),
  ...(!isDevelopment && {
    serializers: pino.serializers,
  }),
});

// Create a pino-http instance for Express
import pinoHttp from "pino-http";
export const pinoHttpInstance = pinoHttp({
  logger,
  level: isDevelopment ? "debug" : "info",
  serializers: pinoHttpInstance.defaults ? pinoHttpInstance.defaults.serializers : {},
  autoRebuild: true,
  redact: ["req.headers.authorization", "req.body.password"],
});

export default logger;
