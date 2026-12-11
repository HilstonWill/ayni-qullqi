"use client";
import type { Decisiones, DecisionSimulada, EscenarioId, Periodo } from "@ayni/financial-engine";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { almacenSeguro } from "./storage";

/** Estado del modo demo (solo fixtures ficticios). Clave separada del modo privado. */
interface DemoState {
  periodo: Periodo;
  /** Decisiones simuladas de la Caja sobre fixtures (espejo local; fuente de verdad sin conexión). */
  decisiones: Decisiones;
  /** Ids de fixtures cuya decisión aún no se confirmó en la sesión remota. */
  pendientes: string[];
  demoPaso: number;
  escenarioFoco: EscenarioId | null;
  setPeriodo: (p: Periodo) => void;
  setDecision: (id: string, d: DecisionSimulada | null, pendiente?: boolean) => void;
  marcarSincronizado: (id: string) => void;
  setDemoPaso: (p: number) => void;
  setEscenarioFoco: (e: EscenarioId | null) => void;
  reiniciar: () => void;
}

export const useDemo = create<DemoState>()(
  persist(
    (set) => ({
      periodo: "2027-01",
      decisiones: {},
      pendientes: [],
      demoPaso: 0,
      escenarioFoco: null,
      setPeriodo: (periodo) => set({ periodo }),
      setDecision: (id, d, pendiente = false) =>
        set((s) => {
          const decisiones = { ...s.decisiones };
          if (d) decisiones[id] = d;
          else delete decisiones[id];
          const pendientes = s.pendientes.filter((x) => x !== id);
          if (d && pendiente) pendientes.push(id);
          return { decisiones, pendientes };
        }),
      marcarSincronizado: (id) => set((s) => ({ pendientes: s.pendientes.filter((x) => x !== id) })),
      setDemoPaso: (demoPaso) => set({ demoPaso }),
      setEscenarioFoco: (escenarioFoco) => set({ escenarioFoco }),
      reiniciar: () => set({ periodo: "2026-11", decisiones: {}, pendientes: [], demoPaso: 0, escenarioFoco: null }),
    }),
    { name: "ayni-demo-v2", version: 2, storage: createJSONStorage(() => almacenSeguro("local")), skipHydration: true },
  ),
);
