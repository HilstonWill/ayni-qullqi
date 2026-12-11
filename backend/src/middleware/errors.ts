import type { NextFunction, Request, Response } from "express";
import { ZodError } from "zod";
import { ApiError } from "../lib/errors";

export function notFoundHandler(_req: Request, _res: Response, next: NextFunction) {
  next(new ApiError(404, "NOT_FOUND", "Ruta no encontrada"));
}

/** Manejo centralizado: sin stack traces en producción y sin registrar payloads ni tokens. */
export function errorHandler(err: unknown, req: Request, res: Response, _next: NextFunction) {
  let e: ApiError;
  if (err instanceof ApiError) e = err;
  else if (err instanceof ZodError)
    e = new ApiError(
      422,
      "VALIDATION_ERROR",
      "Datos inválidos",
      err.issues.map((i) => ({ path: i.path.join("."), message: i.message })),
    );
  else if (err && typeof err === "object" && "type" in err && (err as { type: string }).type === "entity.parse.failed")
    e = new ApiError(400, "BAD_REQUEST", "JSON mal formado");
  else if (err && typeof err === "object" && "type" in err && (err as { type: string }).type === "entity.too.large")
    e = new ApiError(413 as number, "BAD_REQUEST", "Cuerpo demasiado grande");
  else e = new ApiError(500, "INTERNAL_ERROR", "Error interno");

  if (e.status >= 500) {
    const dev = (req.app.locals.config?.nodeEnv ?? "production") !== "production";
    console.error(`[error] ${req.method} ${req.path} → ${e.status}`, dev && err instanceof Error ? err.stack : "");
  }
  res.status(e.status).json({ success: false, error: { code: e.code, message: e.message, details: e.details } });
}
