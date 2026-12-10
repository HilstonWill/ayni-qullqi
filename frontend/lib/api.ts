// Cliente del backend (Render). Si NEXT_PUBLIC_API_URL no está definida o el backend no responde,
// la app sigue funcionando con los datos locales de /data (plan B sin internet).
// Importante (privacidad): los datos de la MYPE real NUNCA se envían al backend; se calculan en el navegador.

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");

export async function apiGet<T>(ruta: string, timeoutMs = 6000): Promise<T> {
  if (!API_URL) throw new Error("Sin API configurada");
  const ctrl = new AbortController();
  const id = setTimeout(() => ctrl.abort(), timeoutMs);
  try {
    const r = await fetch(`${API_URL}${ruta}`, { signal: ctrl.signal, cache: "no-store" });
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return (await r.json()) as T;
  } finally {
    clearTimeout(id);
  }
}
