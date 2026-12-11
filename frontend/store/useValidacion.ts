"use client";
// Registro de validación con las MYPE de la mesa. Se guarda solo en este navegador (no se envía a la API).
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { almacenSeguro } from "./storage";

export interface RegistroValidacion {
  id: string;
  fecha: string;
  mype: string; // alias, sin datos personales
  sector: string;
  problemaConfirmado: "si" | "no" | "parcial";
  problemaDetalle: string;
  comprension: number; // 1–5
  utilidadChat: number; // 1–5
  utilidadSimulador: number; // 1–5
  utilidadPdf: number; // 1–5
  intencionUso: "si" | "no" | "tal_vez";
  comentarios: string;
  cambios: string;
}

export const useValidacion = create<{
  registros: RegistroValidacion[];
  agregar: (r: RegistroValidacion) => void;
  eliminar: (id: string) => void;
  borrarTodo: () => void;
}>()(
  persist(
    (set) => ({
      registros: [],
      agregar: (r) => set((s) => ({ registros: [...s.registros, r] })),
      eliminar: (id) => set((s) => ({ registros: s.registros.filter((x) => x.id !== id) })),
      borrarTodo: () => set({ registros: [] }),
    }),
    { name: "ayni-validacion-v2", version: 2, storage: createJSONStorage(() => almacenSeguro("local")), skipHydration: true },
  ),
);
