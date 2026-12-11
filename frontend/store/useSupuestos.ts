"use client";
import type { Supuestos } from "@ayni/financial-engine";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { almacenSeguro } from "./storage";

/** Supuestos editados en /supuestos: solo durante la sesión del navegador (sessionStorage). */
export const useSupuestosEditados = create<{ editados: Supuestos | null; set: (s: Supuestos | null) => void }>()(
  persist((set) => ({ editados: null, set: (editados) => set({ editados }) }), {
    name: "ayni-supuestos",
    version: 2,
    storage: createJSONStorage(() => almacenSeguro("session")),
    skipHydration: true,
  }),
);
