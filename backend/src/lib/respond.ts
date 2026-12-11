import type { Response } from "express";
import { serializar } from "./serialize";

export function ok(res: Response, data: unknown, status = 200, extraMeta: Record<string, unknown> = {}) {
  const cfg = res.app.locals.config as { methodologyVersion: string; demoMode: boolean };
  res.status(status).json({
    success: true,
    data: serializar(data),
    meta: { demo: cfg.demoMode, methodologyVersion: cfg.methodologyVersion, ...extraMeta },
  });
}
