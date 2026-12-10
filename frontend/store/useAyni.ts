"use client";
// Estado de la demo, persistido SOLO en el navegador (localStorage, con try/catch).
// Aquí viven los datos de la MYPE de la mesa: nunca se envían a un servidor.
import { create } from "zustand";
import { createJSONStorage, persist, type StateStorage } from "zustand/middleware";
import type { EntradaMype, EscenarioId, Supuestos } from "@/lib/engine/types";
import { ChatPaso, type Idioma } from "@/lib/chat/script";
import type { Mes } from "@/lib/labels";

export interface Validacion {
  id: string;
  fecha: string;
  mype: string;
  sector: string;
  problemaConfirmado: boolean;
  entendioResultado: number; // 1–5
  usariaAlerta: boolean;
  pediriaCredito: "si" | "no" | "con_cambios";
  comentarios: string;
  cambiosAplicados: string;
}

/**
 * MYPE de ejemplo para el modo /demo. FASE B (11/12): reemplazar con los 5 datos de la MYPE real
 * de la mesa elegida para el pitch (solo en el navegador; no subir al repositorio público).
 */
export const MYPE_DEMO = {
  nombre: "MYPE de la mesa (ejemplo)",
  ubigeo: "080601", // Sicuani, Canchis
  entrada: {
    sector: "alpaca_fibra",
    ventasMensuales: 5000,
    costosVariablesPct: 0.4,
    costosFijosMensuales: 800,
    cuotaActual: 300,
    cajaDisponible: 4000,
    ultimoCreditoMonto: 6000,
  } satisfies EntradaMype as EntradaMype,
};

const ENTRADA_VACIA: EntradaMype = {
  sector: "alpaca_fibra",
  ventasMensuales: 0,
  costosVariablesPct: 0.4,
  costosFijosMensuales: 0,
  cuotaActual: 0,
  cajaDisponible: 0,
  ultimoCreditoMonto: 0,
};

export type EstadoCliente = { tipo: "preaprobado" | "reprogramacion"; monto: number; fecha: string };

interface AyniState {
  idioma: Idioma;
  consentimiento: boolean;
  nombreMype: string;
  ubigeoMype: string;
  entrada: EntradaMype;
  mypeCargada: boolean;
  chatPaso: ChatPaso;
  mes: Mes;
  supuestos: Supuestos | null; // null = usar los supuestos base (API o /data)
  /** Decisiones de la Caja por id de cliente ("NUEVA" = MYPE cargada en /mype). */
  estados: Record<string, EstadoCliente>;
  validaciones: Validacion[];
  demoPaso: number;
  /** Escenario resaltado en las tarjetas y el gráfico (interacción). */
  escenarioFoco: EscenarioId | null;
  /** El gráfico de caja incluye el crédito sugerido. */
  conCredito: boolean;
  /** Plazo elegido en el simulador de plazo (null = el recomendado). */
  plazoElegido: number | null;

  setIdioma: (i: Idioma) => void;
  setConsentimiento: (v: boolean) => void;
  setEntrada: (p: Partial<EntradaMype>) => void;
  setUbigeoMype: (u: string) => void;
  setNombreMype: (n: string) => void;
  setChatPaso: (p: ChatPaso) => void;
  setMes: (m: Mes) => void;
  setSupuestos: (s: Supuestos | null) => void;
  setEstado: (id: string, e: EstadoCliente | null) => void;
  agregarValidacion: (v: Validacion) => void;
  eliminarValidacion: (id: string) => void;
  setDemoPaso: (p: number) => void;
  setEscenarioFoco: (e: EscenarioId | null) => void;
  setConCredito: (v: boolean) => void;
  setPlazoElegido: (n: number | null) => void;
  cargarMypeDemo: () => void;
  borrarMype: () => void;
  reiniciarDemo: () => void;
}

/** localStorage envuelto en try/catch (modo privado, cuota llena, SSR). */
const almacenamientoSeguro: StateStorage = {
  getItem: (k) => {
    try {
      return typeof window === "undefined" ? null : window.localStorage.getItem(k);
    } catch {
      return null;
    }
  },
  setItem: (k, v) => {
    try {
      if (typeof window !== "undefined") window.localStorage.setItem(k, v);
    } catch {
      /* sin persistencia: la demo sigue funcionando en memoria */
    }
  },
  removeItem: (k) => {
    try {
      if (typeof window !== "undefined") window.localStorage.removeItem(k);
    } catch {
      /* ignorar */
    }
  },
};

const MYPE_INICIAL = {
  consentimiento: false,
  nombreMype: "",
  ubigeoMype: MYPE_DEMO.ubigeo,
  entrada: ENTRADA_VACIA,
  mypeCargada: false,
  chatPaso: ChatPaso.Alerta,
};

export const useAyni = create<AyniState>()(
  persist(
    (set) => ({
      idioma: "es",
      ...MYPE_INICIAL,
      mes: "ene",
      supuestos: null,
      estados: {},
      validaciones: [],
      demoPaso: 0,
      escenarioFoco: null,
      conCredito: true,
      plazoElegido: null,

      setIdioma: (idioma) => set({ idioma }),
      setConsentimiento: (consentimiento) => set({ consentimiento }),
      setEntrada: (p) => set((s) => ({ entrada: { ...s.entrada, ...p }, mypeCargada: true })),
      setUbigeoMype: (ubigeoMype) => set({ ubigeoMype }),
      setNombreMype: (nombreMype) => set({ nombreMype }),
      setChatPaso: (chatPaso) => set({ chatPaso }),
      setMes: (mes) => set({ mes }),
      setSupuestos: (supuestos) => set({ supuestos }),
      setEstado: (id, e) =>
        set((s) => {
          const estados = { ...s.estados };
          if (e) estados[id] = e;
          else delete estados[id];
          return { estados };
        }),
      agregarValidacion: (v) => set((s) => ({ validaciones: [...s.validaciones, v] })),
      eliminarValidacion: (id) => set((s) => ({ validaciones: s.validaciones.filter((v) => v.id !== id) })),
      setDemoPaso: (demoPaso) => set({ demoPaso }),
      setEscenarioFoco: (escenarioFoco) => set({ escenarioFoco }),
      setConCredito: (conCredito) => set({ conCredito }),
      setPlazoElegido: (plazoElegido) => set({ plazoElegido }),
      cargarMypeDemo: () =>
        set({
          nombreMype: MYPE_DEMO.nombre,
          ubigeoMype: MYPE_DEMO.ubigeo,
          entrada: { ...MYPE_DEMO.entrada },
          mypeCargada: true,
          consentimiento: true,
        }),
      borrarMype: () =>
        set((s) => {
          const estados = { ...s.estados };
          delete estados.NUEVA;
          return { ...MYPE_INICIAL, estados };
        }),
      reiniciarDemo: () =>
        set({ ...MYPE_INICIAL, mes: "nov", estados: {}, demoPaso: 0 }),
    }),
    {
      name: "ayni-qullqi-demo",
      version: 1,
      storage: createJSONStorage(() => almacenamientoSeguro),
      skipHydration: true,
    },
  ),
);
