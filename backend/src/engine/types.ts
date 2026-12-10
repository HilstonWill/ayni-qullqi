// Motor financiero de Ayni Qullqi — tipos.
// FUENTE DE VERDAD: backend/src/engine. El frontend tiene una copia sincronizada
// con `npm run sync` desde la raíz (ver scripts/sync-shared.mjs). No editar la copia.

export type Sector = "alpaca_fibra" | "agricola" | "agroindustria" | "textil" | "servicios";
export type Nivel = "verde" | "ambar" | "rojo";
export type EscenarioId = "normal" | "moderada" | "fuerte";

export const SECTORES: Sector[] = ["alpaca_fibra", "agricola", "agroindustria", "textil", "servicios"];
export const ESCENARIOS: EscenarioId[] = ["normal", "moderada", "fuerte"];

export interface EntradaMype {
  // los "5 datos" (+ 3 de crédito)
  sector: Sector;
  ventasMensuales: number; // S/ promedio en meses normales
  costosVariablesPct: number; // 0–1, sobre las ventas
  costosFijosMensuales: number; // S/
  cuotaActual: number; // S/ por mes (0 si no tiene deuda)
  cajaDisponible: number; // S/ ahorros más efectivo
  ultimoCreditoMonto?: number; // para el tope
  tea?: number; // tasa efectiva anual; por defecto la de assumptions.json
}

export interface ResultadoEscenario {
  id: EscenarioId;
  ventas: number;
  costosVariablesPct: number; // cv ajustado por el escenario
  margenOperativo: number; // ventas*(1-cv) - fijos
  flujoLibre: number; // margen - cuotaActual
  mesesQueAguantaCaja: number | "∞";
  cuotaMaximaPagable: number;
  nivel: Nivel;
}

export interface Recomendacion {
  tipo: "credito" | "venta_anticipada" | "reprogramacion";
  monto: number;
  plazoMeses: number;
  graciaMeses: number;
  cuota: number;
  nivelGlobal: Nivel;
  textoSimple: string; // lenguaje sencillo, sin jerga
  supuestos: string[];
  fuentes: string[];
  /** Crédito puente opcional (solo en ámbar): pagable únicamente en sequía moderada. */
  creditoAlternativo?: { monto: number; plazoMeses: number; graciaMeses: number; cuota: number };
  tope: number;
}

export interface Supuestos {
  caidas: Record<Sector, Record<EscenarioId, number>>;
  alzaCostos: Record<EscenarioId, number>;
  tea: number;
  factorSeguridad: number;
  plazoMeses: number;
  plazoMesesAmbar: number;
  graciaPorNivel: Record<Nivel, number>;
  topeMaximo: number;
  topePctUltimoCredito: number;
  topeSinHistorial: number;
  montoMinimo: number;
  mesesAlertaCaja: number;
  moraEvitadaPct: number;
  garantiaPctAgro: number;
  garantiaPctOtros: number;
}

export interface ResultadoPrueba {
  escenarios: Record<EscenarioId, ResultadoEscenario>;
  recomendacion: Recomendacion;
}
