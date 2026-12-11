// Almacenamiento envuelto en try/catch (modo privado del navegador, cuota llena, SSR).
import type { StateStorage } from "zustand/middleware";

export function almacenSeguro(tipo: "local" | "session"): StateStorage {
  const area = () => (typeof window === "undefined" ? null : tipo === "local" ? window.localStorage : window.sessionStorage);
  return {
    getItem: (k) => {
      try {
        return area()?.getItem(k) ?? null;
      } catch {
        return null;
      }
    },
    setItem: (k, v) => {
      try {
        area()?.setItem(k, v);
      } catch {
        /* sin persistencia: la app sigue en memoria */
      }
    },
    removeItem: (k) => {
      try {
        area()?.removeItem(k);
      } catch {
        /* ignorar */
      }
    },
  };
}

/** Solo guarda si el estado trae `persistirLocal: true` (consentimiento explícito); si no, borra la clave. */
export function almacenConConsentimiento(): StateStorage {
  const base = almacenSeguro("local");
  return {
    getItem: base.getItem,
    removeItem: base.removeItem,
    setItem: (k, v) => {
      try {
        const permitido = (JSON.parse(v) as { state?: { persistirLocal?: boolean } }).state?.persistirLocal === true;
        if (permitido) base.setItem(k, v);
        else base.removeItem(k);
      } catch {
        base.removeItem(k);
      }
    },
  };
}
