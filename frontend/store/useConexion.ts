"use client";
// Estado de la conexión con la API de Render y sesión demo (token opaco en sessionStorage).
// Al recuperar la conexión solo se reconcilian decisiones sobre FIXTURES; nunca datos privados.
import { create } from "zustand";
import { API_URL, ApiError, apiGet, apiPost } from "@/lib/api/client";
import { accionSchema, carteraSchema, healthSchema, sesionSchema } from "@/lib/api/schemas";
import { useDemo } from "./useDemo";

export type EstadoConexion = "sin_api" | "verificando" | "conectado" | "local";

interface ConexionState {
  estado: EstadoConexion;
  token: string | null;
  expira: string | null;
  verificadoEn: string | null;
  verificar: () => Promise<void>;
  asegurarSesion: () => Promise<string | null>;
  marcarLocal: () => void;
}

const CLAVE_TOKEN = "ayni-sesion-demo";
const leerToken = (): { token: string; expira: string } | null => {
  try {
    const raw = typeof window !== "undefined" ? window.sessionStorage.getItem(CLAVE_TOKEN) : null;
    const v = raw ? (JSON.parse(raw) as { token: string; expira: string }) : null;
    return v && new Date(v.expira).getTime() > Date.now() ? v : null;
  } catch {
    return null;
  }
};
const guardarToken = (v: { token: string; expira: string } | null) => {
  try {
    if (v) window.sessionStorage.setItem(CLAVE_TOKEN, JSON.stringify(v));
    else window.sessionStorage.removeItem(CLAVE_TOKEN);
  } catch {
    /* ignorar */
  }
};

let verificando: Promise<void> | null = null;

export const useConexion = create<ConexionState>((set, get) => ({
  estado: API_URL ? "verificando" : "sin_api",
  token: null,
  expira: null,
  verificadoEn: null,

  verificar: () => {
    if (!API_URL) {
      set({ estado: "sin_api" });
      return Promise.resolve();
    }
    verificando ??= (async () => {
      set({ estado: "verificando" });
      try {
        // Render (plan gratuito) puede tardar en despertar: timeout amplio solo para health.
        await apiGet("/health", healthSchema, { timeoutMs: 20000, reintentos: 1 });
        set({ estado: "conectado", verificadoEn: new Date().toISOString() });
        await reconciliar(get);
      } catch {
        set({ estado: "local" });
      } finally {
        verificando = null;
      }
    })();
    return verificando;
  },

  asegurarSesion: async () => {
    if (get().estado !== "conectado") return null;
    const guardado = get().token ? { token: get().token!, expira: get().expira! } : leerToken();
    if (guardado && new Date(guardado.expira).getTime() > Date.now() + 60_000) {
      if (!get().token) set({ token: guardado.token, expira: guardado.expira });
      return guardado.token;
    }
    try {
      const { data } = await apiPost("/demo/session", sesionSchema);
      set({ token: data.token, expira: data.expiresAt });
      guardarToken({ token: data.token, expira: data.expiresAt });
      return data.token;
    } catch {
      set({ estado: "local" });
      return null;
    }
  },

  marcarLocal: () => set({ estado: "local" }),
}));

/** Envía a la sesión remota las decisiones sobre fixtures que quedaron pendientes (409 = ya existía). */
async function reconciliar(get: () => ConexionState) {
  const token = await get().asegurarSesion();
  if (!token) return;
  const { decisiones, periodo, marcarSincronizado, setDecision } = useDemo.getState();
  try {
    const { data: remotas } = await apiGet(`/portfolio?periodo=${periodo}`, carteraSchema, { token });
    const enServidor = new Set(remotas.filter((r) => r.decisionSimulada).map((r) => r.id));
    for (const id of Object.keys(decisiones)) {
      if (!/^C\d{3}$/.test(id)) continue; // solo fixtures
      if (enServidor.has(id)) {
        marcarSincronizado(id);
        continue;
      }
      // Pendiente, o confirmada en una sesión remota anterior ya expirada: se envía una vez.
      const ruta = decisiones[id]!.tipo === "preaprobado" ? `/portfolio/${id}/preapproval?periodo=${periodo}` : `/portfolio/${id}/reschedule`;
      try {
        await apiPost(ruta, accionSchema, {}, { token });
        marcarSincronizado(id);
      } catch (e) {
        if (e instanceof ApiError && e.status === 409) {
          // El servidor la rechaza (p. ej. bloqueada por severo deficitario con otros supuestos): se descarta.
          setDecision(id, null);
        }
      }
    }
  } catch (e) {
    if (e instanceof ApiError && e.status === 401) guardarToken(null);
  }
}
