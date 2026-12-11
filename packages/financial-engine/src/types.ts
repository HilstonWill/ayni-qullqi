// Ayni Qullqi 2.0 — motor financiero compartido (navegador y Node). Tipos.
// Sin dependencias de Express ni APIs exclusivas de Node.

export const METHODOLOGY_VERSION = "2.0.0";

export const SECTORES = [
  "alpaca_fibra",
  "agricola",
  "ganaderia",
  "agroindustria",
  "textil",
  "comercio",
  "manufactura",
  "turismo",
  "gastronomia",
  "servicios",
  "transporte",
  "artesania",
  "otros",
] as const;
export type Sector = (typeof SECTORES)[number];

export const ESCENARIOS = ["normal", "moderado", "severo"] as const;
export type EscenarioId = (typeof ESCENARIOS)[number];

/** Alias del proyecto previo (v1): moderada → moderado, fuerte → severo. */
export const ALIAS_ESCENARIO: Record<string, EscenarioId> = {
  normal: "normal",
  moderado: "moderado",
  moderada: "moderado",
  severo: "severo",
  fuerte: "severo",
};

export const NIVELES = ["verde", "ambar", "rojo"] as const;
export type Nivel = (typeof NIVELES)[number];

export const RIESGOS = [
  "el_nino",
  "sequia",
  "inundacion",
  "helada",
  "deslizamiento",
  "extorsion",
  "robo",
  "caida_ventas",
  "incremento_costos",
  "sobreendeudamiento",
  "perdida_inventario",
  "cierre_temporal",
  "crisis_economica",
  "alza_combustible",
  "falta_proveedor",
  "caida_turismo",
  "problema_familiar",
] as const;
export type Riesgo = (typeof RIESGOS)[number];

/** Riesgos que usan la tabla de caídas por sector (supuestos de sequía del proyecto previo). */
export const RIESGOS_CLIMA_SECTOR: Riesgo[] = ["el_nino", "sequia"];
/** Riesgos sensibles: opcionales y excluidos del pasaporte salvo consentimiento. */
export const RIESGOS_SENSIBLES: Riesgo[] = ["extorsion", "robo", "problema_familiar"];

export type Formalizacion = "informal" | "en_proceso" | "formal";

/**
 * Datos de la MYPE. Los cinco datos esenciales (más el sector) pueden ser `null` = "no sé":
 * nunca se convierten a cero; el diagnóstico queda "incompleto".
 */
export interface EntradaMype {
  sector: Sector;
  ventasMensuales: number | null;
  /** Fracción 0–1 sobre las ventas. */
  costosVariablesPct: number | null;
  costosFijosMensuales: number | null;
  /** 0 si no tiene deuda. */
  cuotaActual: number | null;
  /** Efectivo + ahorros disponibles. Si ya incluye el fondo de emergencia, no se suma otra vez. */
  cajaDisponible: number | null;
  // Opcionales
  ultimoCreditoMonto?: number | null;
  tea?: number | null;
  inventario?: number | null;
  cuentasPorCobrar?: number | null;
  cuentasPorPagar?: number | null;
  deudaTotal?: number | null;
  fondoEmergencia?: number | null;
  /** true si `fondoEmergencia` está fuera de `cajaDisponible` (se suma a la caja). Por defecto false. */
  fondoEmergenciaSeparado?: boolean;
  formalizacion?: Formalizacion | null;
  registraVentas?: boolean | null;
  registraGastos?: boolean | null;
  separaFinanzas?: boolean | null;
  tieneSeguro?: boolean | null;
  tienePlanContinuidad?: boolean | null;
}

/** Entrada con los cinco datos esenciales presentes. */
export interface EntradaCompleta extends EntradaMype {
  ventasMensuales: number;
  costosVariablesPct: number;
  costosFijosMensuales: number;
  cuotaActual: number;
  cajaDisponible: number;
}

export const CAMPOS_ESENCIALES = [
  "ventasMensuales",
  "costosVariablesPct",
  "costosFijosMensuales",
  "cuotaActual",
  "cajaDisponible",
] as const;
export type CampoEsencial = (typeof CAMPOS_ESENCIALES)[number];

export interface ParametrosEscenario {
  /** Fracción 0–1 de caída de ventas durante los días operativos. */
  caidaVentas: number;
  /** Fracción ≥ 0 de alza de costos variables. */
  alzaCostos: number;
  /** Días sin operar por mes (0–30). */
  diasInterrupcion: number;
  /** Pérdida extraordinaria única (S/), aplicada en `mesPerdida`. */
  perdidaExtraordinaria: number;
  /** 0 = inmediatamente (antes del primer mes). */
  mesPerdida: number;
  /** Meses que dura el shock (1–24). Después vuelve el flujo normal. */
  duracionMeses: number;
}

export interface PresetRiesgo {
  etiqueta: string;
  moderado: Omit<ParametrosEscenario, "perdidaExtraordinaria" | "mesPerdida">;
  severo: Omit<ParametrosEscenario, "perdidaExtraordinaria" | "mesPerdida">;
}

export interface Supuestos {
  version: string;
  /** Caída de ventas por sector para El Niño / sequía (supuestos, no pronósticos). */
  caidasSequia: Record<Sector, Record<EscenarioId, number>>;
  alzaCostosSequia: Record<EscenarioId, number>;
  duracionSequia: Record<Exclude<EscenarioId, "normal">, number>;
  /** Presets editables para otros riesgos (supuestos rotulados). */
  presetsRiesgo: Partial<Record<Riesgo, PresetRiesgo>>;
  tea: number;
  factorSeguridad: number;
  plazoMeses: number;
  graciaPorNivel: Record<Nivel, number>;
  topeMaximo: number;
  topePctUltimoCredito: number;
  montoMinimo: number;
  /** Diagnóstico: reserva mínima en meses de gastos inevitables (por defecto 1). */
  umbralReservaMeses: number;
  /** Diagnóstico: cobertura mínima de deuda (por defecto 1.5). */
  umbralCobertura: number;
  horizonteMeses: number;
}

export interface PuntoCaja {
  mes: number;
  flujo: number;
  perdida: number;
  saldo: number;
}

export interface ResultadoEscenario {
  id: EscenarioId;
  riesgo: Riesgo;
  parametros: ParametrosEscenario;
  factorOperacion: number;
  ventas: number;
  costosVariables: number;
  costosFijos: number;
  margenOperativo: number;
  flujoLibre: number;
  /** % (puntos porcentuales); null si ventas = 0. */
  margenCajaPct: number | null;
  ratioServicioDeudaPct: number | null;
  /** Meses de caja si el flujo es negativo; null = no se agota bajo estos supuestos. */
  autonomiaMeses: number | null;
  autonomiaEstado: "se_agota" | "no_se_agota";
  capacidadNuevaCuota: number;
  proyeccion: PuntoCaja[];
  saldoInicialTrasPerdida: number;
  saldoMinimo: number;
  brecha: number;
  primerMesAgotamiento: number | null;
  nivel: Nivel;
  explicacion: string;
}

export type EstadoFactor = "ok" | "alerta" | "critico" | "desconocido" | "no_aplica";

export interface FactorDiagnostico {
  id: "liquidez" | "flujo" | "cobertura" | "registros" | "preparacion";
  titulo: string;
  estado: EstadoFactor;
  valor: string;
  explicacion: string;
}

export interface Indicadores {
  ventas: number;
  costosVariables: number;
  costosFijos: number;
  margenOperativo: number;
  flujoLibre: number;
  margenCajaPct: number | null;
  ratioServicioDeudaPct: number | null;
  coberturaDeuda: number | null;
  coberturaEstado: "sin_deuda" | "calculada";
  capacidadNuevaCuota: number;
  cajaEfectiva: number;
  /** Costos fijos + cuota actual: lo que se paga aunque no haya ventas. */
  gastosInevitables: number;
  /** Autonomía si las ventas cayeran a cero: caja / gastos inevitables (también es la reserva en meses). */
  autonomiaSinVentasMeses: number | null;
  patrimonioEstimado: number | null;
  patrimonioParcial: boolean;
}

export interface Diagnostico {
  estado: "completo" | "incompleto";
  nivel: Nivel | null;
  faltantes: CampoEsencial[];
  indicadores: Indicadores | null;
  factores: FactorDiagnostico[];
  resumen: string;
}

export interface FilaCronograma {
  mes: number;
  saldoInicial: number;
  interes: number;
  amortizacion: number;
  cuota: number;
  saldoFinal: number;
  enGracia: boolean;
}

export interface SimulacionCredito {
  monto: number;
  tea: number;
  tasaMensual: number;
  plazoMeses: number;
  graciaMeses: number;
  principalEfectivo: number;
  cuota: number;
  cronograma: FilaCronograma[];
  totalPagado: number;
  totalIntereses: number;
  comisiones: number;
  seguros: number;
}

export type Decision = "credito_sugerido" | "evaluacion_adicional" | "fortalecimiento" | "no_recomendado" | "datos_insuficientes";

export interface Verificacion {
  id: string;
  ok: boolean;
  detalle: string;
}

export interface RecomendacionFinanciera {
  decision: Decision;
  nivel: Nivel | null;
  preaprobable: boolean;
  monto: number | null;
  plazoMeses: number | null;
  graciaMeses: number | null;
  cuota: number | null;
  tope: number | null;
  cuotaObjetivo: number;
  alternativa: "reprogramacion" | "recuperacion" | "fortalecimiento" | null;
  textoSimple: string;
  motivos: string[];
  verificaciones: Verificacion[];
  supuestos: string[];
}

export interface Regla {
  id: string;
  categoria: "liquidez" | "costos" | "deuda" | "registros" | "formalizacion" | "clima" | "seguridad" | "ventas" | "preparacion";
  prioridad: 1 | 2 | 3;
  titulo: string;
  justificacion: string;
  pasos: string[];
}

export interface ResultadoEvaluacion {
  methodologyVersion: string;
  riesgo: Riesgo;
  nivelAlerta: Nivel;
  diagnostico: Diagnostico;
  escenarios: Record<EscenarioId, ResultadoEscenario> | null;
  financiamiento: RecomendacionFinanciera;
  reglas: Regla[];
}
