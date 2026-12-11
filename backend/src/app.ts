import cors from "cors";
import express from "express";
import { rateLimit } from "express-rate-limit";
import helmet from "helmet";
import { loadConfig, type Config } from "./config/env";
import { ApiError } from "./lib/errors";
import { errorHandler, notFoundHandler } from "./middleware/errors";
import { SessionStore } from "./repositories/sessions";
import { v1Router } from "./routes/v1";

export function createApp(overrides: Partial<Config> = {}) {
  const config = loadConfig(process.env, overrides);
  const store = new SessionStore(config.sessionTtlMs, config.maxSessions);
  const app = express();
  app.locals.config = config;
  app.disable("x-powered-by");
  if (config.nodeEnv === "production") app.set("trust proxy", 1); // detrás del proxy de Render

  app.use(helmet());
  // CORS: lista de orígenes exactos. No sustituye la autenticación.
  app.use(
    cors({
      origin: (origin, cb) => cb(null, !origin || config.allowedOrigins.includes(origin)),
      methods: ["GET", "POST"],
      allowedHeaders: ["Content-Type", "X-Session-Token"],
      maxAge: 600,
    }),
  );
  const limite = (limit: number) =>
    rateLimit({
      windowMs: config.rateLimitWindowMs,
      limit,
      standardHeaders: "draft-8",
      legacyHeaders: false,
      handler: (_req, _res, next) => next(new ApiError(429, "RATE_LIMITED", "Demasiadas solicitudes. Intente en unos minutos.")),
    });
  app.use("/api", limite(config.rateLimitMax));
  app.post("/api/*splat", limite(config.rateLimitPostMax));
  app.use(express.json({ limit: "20kb", strict: true }));

  app.get("/", (_req, res) => res.redirect(302, "/api/v1/docs"));
  app.use("/api/v1", v1Router(store));
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
