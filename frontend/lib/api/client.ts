// Cliente API centralizado (Render). Timeout con AbortController, validación Zod del sobre,
// reintentos limitados SOLO en GET. Privacidad: este cliente nunca recibe datos reales de la MYPE;
// los POST solo envían identificadores de fixtures o cuerpos vacíos.
import { z } from "zod";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

const errorSchema = z.object({
  success: z.literal(false),
  error: z.object({ code: z.string(), message: z.string(), details: z.array(z.unknown()) }),
});
const metaSchema = z.object({ demo: z.boolean(), methodologyVersion: z.string() }).passthrough();

export class ApiError extends Error {
  constructor(
    public status: number,
    public code: string,
    message: string,
  ) {
    super(message);
  }
}

export interface Opciones {
  timeoutMs?: number;
  reintentos?: number;
  token?: string | null;
  signal?: AbortSignal;
}

async function pedir<T extends z.ZodType>(metodo: "GET" | "POST", ruta: string, schema: T, cuerpo: unknown, o: Opciones): Promise<{ data: z.infer<T>; meta: z.infer<typeof metaSchema> }> {
  if (!API_URL) throw new ApiError(0, "SIN_API", "Sin API configurada (NEXT_PUBLIC_API_URL)");
  const intentos = metodo === "GET" ? 1 + Math.min(o.reintentos ?? 1, 2) : 1;
  let ultimo: unknown;
  for (let i = 0; i < intentos; i++) {
    const ctrl = new AbortController();
    const id = setTimeout(() => ctrl.abort(), o.timeoutMs ?? 8000);
    o.signal?.addEventListener("abort", () => ctrl.abort(), { once: true });
    try {
      const r = await fetch(`${API_URL}${ruta}`, {
        method: metodo,
        signal: ctrl.signal,
        cache: "no-store",
        credentials: "omit",
        headers: {
          ...(metodo === "POST" ? { "Content-Type": "application/json" } : {}),
          ...(o.token ? { "X-Session-Token": o.token } : {}),
        },
        body: metodo === "POST" ? JSON.stringify(cuerpo ?? {}) : undefined,
      });
      const json: unknown = await r.json().catch(() => null);
      if (!r.ok) {
        const e = errorSchema.safeParse(json);
        throw new ApiError(r.status, e.success ? e.data.error.code : "HTTP_ERROR", e.success ? e.data.error.message : `HTTP ${r.status}`);
      }
      const sobre = z.object({ success: z.literal(true), data: z.unknown(), meta: metaSchema }).safeParse(json);
      const datos = sobre.success ? schema.safeParse(sobre.data.data) : null;
      if (!sobre.success || !datos?.success) throw new ApiError(r.status, "RESPUESTA_INVALIDA", "La respuesta de la API no cumple el contrato");
      return { data: datos.data as z.infer<T>, meta: sobre.data.meta };
    } catch (err) {
      ultimo = err;
      // No reintentar errores de cliente (4xx) ni respuestas inválidas.
      if (err instanceof ApiError && err.status >= 400 && err.status < 500) throw err;
      if (o.signal?.aborted) throw err;
      if (i < intentos - 1) await new Promise((res) => setTimeout(res, 400 * (i + 1)));
    } finally {
      clearTimeout(id);
    }
  }
  throw ultimo instanceof Error ? ultimo : new ApiError(0, "RED", "Sin conexión con la API");
}

export const apiGet = <T extends z.ZodType>(ruta: string, schema: T, o: Opciones = {}) => pedir("GET", ruta, schema, undefined, o);
/** POST sin reintentos automáticos. `cuerpo` debe contener solo identificadores de fixtures o parámetros demo. */
export const apiPost = <T extends z.ZodType>(ruta: string, schema: T, cuerpo: Record<string, unknown> = {}, o: Opciones = {}) =>
  pedir("POST", ruta, schema, cuerpo, o);
