import type { NextFunction, Request, Response } from "express";
import { unauthorized } from "../lib/errors";
import type { SessionStore, SesionDemo } from "../repositories/sessions";

export const SESSION_HEADER = "x-session-token";

declare module "express-serve-static-core" {
  interface Request {
    sesion?: SesionDemo;
    sesionToken?: string;
  }
}

/** Lee la sesión si se envía. Un token enviado pero inválido o expirado → 401. */
export function sesionOpcional(store: SessionStore) {
  return (req: Request, _res: Response, next: NextFunction) => {
    const token = req.get(SESSION_HEADER);
    if (!token) return next();
    const sesion = store.obtener(token);
    if (!sesion) return next(unauthorized());
    req.sesion = sesion;
    req.sesionToken = token;
    next();
  };
}

/** Exige una sesión válida (rutas de mutación). */
export function sesionRequerida(req: Request, _res: Response, next: NextFunction) {
  if (!req.sesion) return next(unauthorized("Se requiere el encabezado X-Session-Token de una sesión demo válida"));
  next();
}
