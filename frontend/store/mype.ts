"use client";
// Datos de la MYPE. Dos stores con la misma forma y claves separadas:
//  - useMypeDemo: MYPE FICTICIA del modo demo (persistida en localStorage).
//  - useMypePrivado: datos REALES; en memoria por defecto y en localStorage solo con consentimiento.
// Ninguno de los dos se envía a la API, a analítica, a logs ni a una IA.
import type { AjustesEscenarios, EntradaMype, EscenarioId, ParametrosEscenario, Riesgo } from "@ayni/financial-engine";
import { create, type Mutate, type StoreApi, type UseBoundStore } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { Idioma } from "@/lib/chat/script";
import { useModo } from "./useModo";
import { almacenConConsentimiento, almacenSeguro } from "./storage";

export type MetodoPago = "efectivo" | "billetera" | "transferencia" | "tarjeta" | "otro";

export interface Movimiento {
  id: string;
  fecha: string; // YYYY-MM-DD (America/Lima)
  concepto: string;
  categoria: string;
  importe: number;
  metodo: MetodoPago;
  /** Ventas: cobrado/pendiente. Gastos: pagado/pendiente. */
  estado: "cobrado" | "pagado" | "pendiente";
  /** Solo gastos. */
  tipo?: "fijo" | "variable";
}

export interface Perfil {
  nombreComercial: string;
  ubigeo: string;
  antiguedadAnios: number | null;
  trabajadores: number | null;
  ruc: string;
  objetivos: string[];
  /** ¿Cuenta con garante o aval? (null = no sabe / no responde) */
  garante?: boolean | null;
  /** Número de socios (además del titular). */
  socios?: number | null;
  /** Meses de temporada alta, texto libre corto local (p. ej. «abril a setiembre»). */
  temporadaAlta?: string;
  /** Meses de temporada alta (1 = enero … 12 = diciembre). */
  mesesAlta?: number[];
  /** Ventas de un mes de temporada alta / baja (S/). null = no sabe: se usa el mes normal. */
  ventasAlta?: number | null;
  ventasBaja?: number | null;
  /** Préstamo que piensa pedir (S/), para el calendario. */
  montoPlan?: number | null;
  /** Cuota que podría pagar en un mes de temporada baja (plan por temporada). */
  cuotaBaja?: number | null;
}

export interface Balance {
  activoFijo: number | null;
  otrosActivos: number | null;
  otrosPasivos: number | null;
}

export interface MypeDatos {
  perfil: Perfil;
  entrada: EntradaMype;
  riesgo: Riesgo;
  /** Riesgos sensibles declarados (opcional). Se excluyen del PDF salvo consentimiento. */
  riesgosSensibles: Riesgo[];
  incluirSensiblesEnPdf: boolean;
  ajustes: AjustesEscenarios;
  ventas: Movimiento[];
  gastos: Movimiento[];
  balance: Balance;
  idioma: Idioma;
  chatPaso: number;
  consentimiento: boolean;
  persistirLocal: boolean;
  formalizacionHecha: string[];
}

export interface MypeStore extends MypeDatos {
  setPerfil: (p: Partial<Perfil>) => void;
  setEntrada: (p: Partial<EntradaMype>) => void;
  setRiesgo: (r: Riesgo) => void;
  setRiesgosSensibles: (r: Riesgo[]) => void;
  setIncluirSensibles: (v: boolean) => void;
  setAjuste: (esc: EscenarioId, p: Partial<ParametrosEscenario>) => void;
  limpiarAjustes: () => void;
  guardarMovimiento: (tipo: "ventas" | "gastos", m: Movimiento) => void;
  borrarMovimiento: (tipo: "ventas" | "gastos", id: string) => void;
  setBalance: (b: Partial<Balance>) => void;
  setIdioma: (i: Idioma) => void;
  setChatPaso: (p: number) => void;
  setConsentimiento: (v: boolean) => void;
  setPersistirLocal: (v: boolean) => void;
  toggleFormalizacion: (id: string) => void;
  borrarTodo: () => void;
  /** Reemplaza los datos con una copia cargada desde un archivo del propio usuario. */
  cargarDatos: (d: Partial<MypeDatos>) => void;
  /** Reemplaza todo por un ejemplo (modo demo). */
  cargarEjemplo: (d: MypeDatos) => void;
}

export const ENTRADA_VACIA: EntradaMype = {
  sector: "comercio",
  ventasMensuales: null,
  costosVariablesPct: null,
  costosFijosMensuales: null,
  cuotaActual: null,
  cajaDisponible: null,
};

const VACIO: MypeDatos = {
  perfil: { nombreComercial: "", ubigeo: "080101", antiguedadAnios: null, trabajadores: null, ruc: "", objetivos: [], garante: null, socios: null, temporadaAlta: "", mesesAlta: [], ventasAlta: null, ventasBaja: null },
  entrada: ENTRADA_VACIA,
  riesgo: "el_nino",
  riesgosSensibles: [],
  incluirSensiblesEnPdf: false,
  ajustes: {},
  ventas: [],
  gastos: [],
  balance: { activoFijo: null, otrosActivos: null, otrosPasivos: null },
  idioma: "es",
  chatPaso: 0,
  consentimiento: false,
  persistirLocal: false,
  formalizacionHecha: [],
};

/**
 * Ejemplos del modo demo, basados en las empresas que presentaron su caso al equipo (anonimizados: sin nombre
 * ni marca). Los datos que el empresario no dio se marcan como estimados en `nota`.
 */
export type EjemploId = "telares" | "cacao";

export const EJEMPLOS: Record<EjemploId, { titulo: string; nota: string; datos: MypeDatos }> = {
  telares: {
    titulo: "Taller de telares",
    nota: "Caso real, sin nombre. Algunos montos son estimados.",
    datos: {
      ...VACIO,
      perfil: {
        nombreComercial: "Taller de telares (caso real)",
        ubigeo: "080101",
        antiguedadAnios: 20,
        trabajadores: 3,
        ruc: "",
        objetivos: ["capital_trabajo"],
        garante: null,
        socios: 0,
        temporadaAlta: "abril a setiembre",
        mesesAlta: [4, 5, 6, 7, 8, 9],
        // 5 telares de S/ 2,500 en temporada alta y 2 en baja (estimado).
        ventasAlta: 12500,
        ventasBaja: 5000,
        montoPlan: 10000,
        cuotaBaja: 550,
      },
      entrada: {
        sector: "artesania",
        ventasMensuales: 8750,
        costosVariablesPct: 0.65,
        // S/ 500 del taller (gastos trimestrales / 3) + S/ 1,200 de gasto familiar (estimado).
        costosFijosMensuales: 1700,
        cuotaActual: 0,
        cajaDisponible: 2000,
        ultimoCreditoMonto: 20000,
        tea: 0.3,
        formalizacion: "formal",
        registraVentas: true,
        registraGastos: true,
        separaFinanzas: false,
        tieneSeguro: false,
        tienePlanContinuidad: false,
      },
      riesgo: "el_nino",
      consentimiento: true,
    },
  },
  cacao: {
    titulo: "Cacao y chocolate",
    nota: "Problemas reales del caso; los montos son estimados.",
    datos: {
      ...VACIO,
      perfil: {
        nombreComercial: "Cacao y chocolate (caso real)",
        ubigeo: "080101",
        antiguedadAnios: 8,
        trabajadores: 4,
        ruc: "",
        objetivos: ["capital_trabajo"],
        garante: null,
        socios: 0,
        temporadaAlta: "",
        mesesAlta: [],
        ventasAlta: null,
        ventasBaja: null,
        montoPlan: 8000,
        cuotaBaja: null,
      },
      entrada: {
        sector: "agroindustria",
        ventasMensuales: 7000,
        costosVariablesPct: 0.55,
        costosFijosMensuales: 1800,
        cuotaActual: 400,
        cajaDisponible: 3000,
        ultimoCreditoMonto: 8000,
        formalizacion: "en_proceso",
        registraVentas: true,
        registraGastos: false,
        separaFinanzas: false,
        tieneSeguro: false,
        tienePlanContinuidad: false,
      },
      riesgo: "sequia",
      consentimiento: true,
    },
  },
};

export const MYPE_DEMO: MypeDatos = EJEMPLOS.telares.datos;

function crearStore(nombre: string, inicial: MypeDatos, privado: boolean): UseBoundStore<Mutate<StoreApi<MypeStore>, [["zustand/persist", unknown]]>> {
  return create<MypeStore>()(
    persist(
      (set) => ({
        ...inicial,
        setPerfil: (p) => set((s) => ({ perfil: { ...s.perfil, ...p } })),
        setEntrada: (p) => set((s) => ({ entrada: { ...s.entrada, ...p } })),
        setRiesgo: (riesgo) => set({ riesgo, ajustes: {} }),
        setRiesgosSensibles: (riesgosSensibles) => set({ riesgosSensibles }),
        setIncluirSensibles: (incluirSensiblesEnPdf) => set({ incluirSensiblesEnPdf }),
        setAjuste: (esc, p) => set((s) => ({ ajustes: { ...s.ajustes, [esc]: { ...(s.ajustes[esc] ?? {}), ...p } } })),
        limpiarAjustes: () => set({ ajustes: {} }),
        guardarMovimiento: (tipo, m) =>
          set((s) => {
            const lista = s[tipo];
            const i = lista.findIndex((x) => x.id === m.id);
            return { [tipo]: i >= 0 ? lista.map((x) => (x.id === m.id ? m : x)) : [m, ...lista] } as Partial<MypeStore>;
          }),
        borrarMovimiento: (tipo, id) => set((s) => ({ [tipo]: s[tipo].filter((x) => x.id !== id) }) as Partial<MypeStore>),
        setBalance: (b) => set((s) => ({ balance: { ...s.balance, ...b } })),
        setIdioma: (idioma) => set({ idioma }),
        setChatPaso: (chatPaso) => set({ chatPaso }),
        setConsentimiento: (consentimiento) => set({ consentimiento }),
        setPersistirLocal: (persistirLocal) => set({ persistirLocal }),
        toggleFormalizacion: (id) =>
          set((s) => ({
            formalizacionHecha: s.formalizacionHecha.includes(id) ? s.formalizacionHecha.filter((x) => x !== id) : [...s.formalizacionHecha, id],
          })),
        borrarTodo: () => set({ ...inicial, persistirLocal: false }),
        cargarEjemplo: (d) => set({ ...d }),
        cargarDatos: (d) => set((s) => ({ ...d, perfil: { ...s.perfil, ...(d.perfil ?? {}) }, entrada: { ...s.entrada, ...(d.entrada ?? {}) } })),
      }),
      {
        name: nombre,
        version: 2,
        storage: createJSONStorage(() => (privado ? almacenConConsentimiento() : almacenSeguro("local"))),
        skipHydration: true,
      },
    ),
  );
}

export const useMypeDemo = crearStore("ayni-mype-demo-v3", MYPE_DEMO, false);
export const useMypePrivado = crearStore("ayni-mype-privado-v2", VACIO, true);

/** Selector sobre la MYPE del modo activo. */
export function useMype<T>(sel: (s: MypeStore) => T): T {
  const modo = useModo((s) => s.modo);
  const demo = useMypeDemo(sel);
  const privado = useMypePrivado(sel);
  return modo === "demo" ? demo : privado;
}

export function mypeActivo(): MypeStore {
  return (useModo.getState().modo === "demo" ? useMypeDemo : useMypePrivado).getState();
}
