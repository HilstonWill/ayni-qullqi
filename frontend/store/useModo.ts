"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { almacenSeguro } from "./storage";

/**
 * demo: MYPE ficticia y fixtures (la cartera puede sincronizarse con la API).
 * privado: datos reales solo en este navegador; nunca se envían a la API ni a terceros.
 */
export type Modo = "demo" | "privado";

export const useModo = create<{ modo: Modo; setModo: (m: Modo) => void }>()(
  persist((set) => ({ modo: "demo", setModo: (modo) => set({ modo }) }), {
    name: "ayni-modo",
    version: 2,
    storage: createJSONStorage(() => almacenSeguro("local")),
    skipHydration: true,
  }),
);
