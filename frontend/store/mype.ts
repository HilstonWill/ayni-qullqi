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

/** MYPE FICTICIA del modo demo (Sicuani, Canchis). No corresponde a ningún negocio real. */
export const MYPE_DEMO: MypeDatos = {
  ...VACIO,
  perfil: { nombreComercial: "Alpacas Ejemplo Sicuani (ficticio)", ubigeo: "080601", antiguedadAnios: 6, trabajadores: 2, ruc: "", objetivos: ["capital_trabajo"], garante: false, socios: 0, temporadaAlta: "abril a setiembre", mesesAlta: [4, 5, 6, 7, 8, 9], ventasAlta: 6500, ventasBaja: 3500 },
  entrada: {
    sector: "alpaca_fibra",
    ventasMensuales: 5000,
    costosVariablesPct: 0.4,
    costosFijosMensuales: 800,
    cuotaActual: 300,
    cajaDisponible: 4000,
    ultimoCreditoMonto: 6000,
    inventario: 2500,
    cuentasPorCobrar: 600,
    cuentasPorPagar: 400,
    deudaTotal: 3200,
    formalizacion: "en_proceso",
    registraVentas: true,
    registraGastos: false,
    separaFinanzas: false,
    tieneSeguro: false,
    tienePlanContinuidad: false,
  },
  consentimiento: true,
};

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

export const useMypeDemo = crearStore("ayni-mype-demo-v2", MYPE_DEMO, false);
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
