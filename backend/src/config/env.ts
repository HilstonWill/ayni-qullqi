import { METHODOLOGY_VERSION } from "@ayni/financial-engine";

export interface Config {
  nodeEnv: string;
  port: number;
  allowedOrigins: string[];
  demoMode: boolean;
  methodologyVersion: string;
  sessionTtlMs: number;
  maxSessions: number;
  rateLimitWindowMs: number;
  rateLimitMax: number;
  rateLimitPostMax: number;
}

/** Lee la configuración del entorno. Sin comodines en CORS: solo orígenes exactos. */
export function loadConfig(env: NodeJS.ProcessEnv = process.env, overrides: Partial<Config> = {}): Config {
  const nodeEnv = env.NODE_ENV ?? "development";
  const defaultsOrigins = nodeEnv === "production" ? "" : "http://localhost:3000";
  return {
    nodeEnv,
    port: Number(env.PORT ?? 4000),
    allowedOrigins: (env.ALLOWED_ORIGINS ?? defaultsOrigins)
      .split(",")
      .map((s) => s.trim().replace(/\/$/, ""))
      .filter((s) => s && s !== "*"),
    demoMode: (env.DEMO_MODE ?? "true") !== "false",
    methodologyVersion: env.METHODOLOGY_VERSION ?? METHODOLOGY_VERSION,
    sessionTtlMs: Number(env.SESSION_TTL_MINUTES ?? 120) * 60_000,
    maxSessions: Number(env.MAX_SESSIONS ?? 500),
    rateLimitWindowMs: 15 * 60_000,
    rateLimitMax: Number(env.RATE_LIMIT_MAX ?? 600),
    rateLimitPostMax: Number(env.RATE_LIMIT_POST_MAX ?? 120),
    ...overrides,
  };
}
