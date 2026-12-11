// Prueba de estrés: normal, moderado y severo para cualquier riesgo. Funciones puras.
import { d, dmax, Dec, num } from "./decimal";
import {
  CAMPOS_ESENCIALES,
  ESCENARIOS,
  RIESGOS_CLIMA_SECTOR,
  type CampoEsencial,
  type EntradaCompleta,
  type EntradaMype,
  type EscenarioId,
  type Nivel,
  type ParametrosEscenario,
  type PuntoCaja,
  type ResultadoEscenario,
  type Riesgo,
  type Sector,
  type Supuestos,
} from "./types";

export type AjustesEscenarios = Partial<Record<EscenarioId, Partial<ParametrosEscenario>>>;

/** Devuelve la entrada completa o la lista de datos esenciales faltantes (null/undefined/no finito). */
export function completar(e: EntradaMype): { entrada: EntradaCompleta | null; faltantes: CampoEsencial[] } {
  const faltantes = CAMPOS_ESENCIALES.filter((k) => {
    const v = e[k];
    return v === null || v === undefined || !Number.isFinite(v);
  });
  return { entrada: faltantes.length ? null : (e as EntradaCompleta), faltantes };
}

/** Caja + fondo de emergencia solo si se declaró separado (evita sumarlo dos veces). */
export function cajaEfectiva(e: EntradaCompleta): number {
  const fondo = e.fondoEmergenciaSeparado && e.fondoEmergencia ? e.fondoEmergencia : 0;
  return num(d(e.cajaDisponible).plus(fondo));
}

const SIN_SHOCK: ParametrosEscenario = {
  caidaVentas: 0,
  alzaCostos: 0,
  diasInterrupcion: 0,
  perdidaExtraordinaria: 0,
  mesPerdida: 0,
  duracionMeses: 1,
};

/** Parámetros por defecto (supuestos editables, no pronósticos) + ajustes del usuario. */
export function parametrosEscenario(
  sector: Sector,
  riesgo: Riesgo,
  id: EscenarioId,
  s: Supuestos,
  ajustes?: Partial<ParametrosEscenario>,
): ParametrosEscenario {
  let base: ParametrosEscenario;
  if (id === "normal") {
    base = { ...SIN_SHOCK, duracionMeses: s.horizonteMeses };
  } else if (RIESGOS_CLIMA_SECTOR.includes(riesgo)) {
    base = {
      ...SIN_SHOCK,
      caidaVentas: s.caidasSequia[sector][id],
      alzaCostos: s.alzaCostosSequia[id],
      duracionMeses: s.duracionSequia[id],
    };
  } else {
    const p = s.presetsRiesgo[riesgo];
    base = p ? { ...SIN_SHOCK, ...p[id] } : { ...SIN_SHOCK, duracionMeses: 3 };
  }
  return { ...base, ...(ajustes ?? {}) };
}

interface FlujoMes {
  ventas: Dec;
  cv: Dec;
  margen: Dec;
  flujo: Dec;
  factorOperacion: Dec;
}

/**
 * factorOperacion = max(0, (30 − días)/30); ventas = base × (1 − caída) × factor;
 * CV = ventas × cv% × (1 + alza) (sin tope al 100 %); margen = ventas − CV − fijos; flujo = margen − cuota.
 */
function flujoMensual(e: EntradaCompleta, p: Pick<ParametrosEscenario, "caidaVentas" | "alzaCostos" | "diasInterrupcion">): FlujoMes {
  const factorOperacion = dmax(d(0), d(30).minus(p.diasInterrupcion).div(30));
  const ventas = d(e.ventasMensuales).times(d(1).minus(p.caidaVentas)).times(factorOperacion);
  const cv = ventas.times(e.costosVariablesPct).times(d(1).plus(p.alzaCostos));
  const margen = ventas.minus(cv).minus(e.costosFijosMensuales);
  const flujo = margen.minus(e.cuotaActual);
  return { ventas, cv, margen, flujo, factorOperacion };
}

export interface OpcionesProyeccion {
  horizonteMeses: number;
  /** Cuota de un crédito nuevo hipotético (para verificar la recomendación). */
  cuotaNueva?: number;
  graciaMeses?: number;
  plazoMeses?: number;
}

/** Saldo de caja mes a mes: inicial + flujo − pérdida (una vez) − cuota nueva. */
export function proyectarCaja(e: EntradaCompleta, p: ParametrosEscenario, o: OpcionesProyeccion): PuntoCaja[] {
  const shock = flujoMensual(e, p).flujo;
  const normal = flujoMensual(e, SIN_SHOCK).flujo;
  const perdida = d(p.perdidaExtraordinaria);
  let saldo = d(cajaEfectiva(e));
  if (p.mesPerdida === 0) saldo = saldo.minus(perdida);
  const puntos: PuntoCaja[] = [{ mes: 0, flujo: 0, perdida: p.mesPerdida === 0 ? num(perdida) : 0, saldo: num(saldo) }];
  const gracia = o.graciaMeses ?? 0;
  const plazo = o.plazoMeses ?? Infinity;
  for (let mes = 1; mes <= o.horizonteMeses; mes++) {
    const flujo = mes <= p.duracionMeses ? shock : normal;
    const perdidaMes = mes === p.mesPerdida ? perdida : d(0);
    const cuota = o.cuotaNueva && mes > gracia && mes <= plazo ? d(o.cuotaNueva) : d(0);
    saldo = saldo.plus(flujo).minus(perdidaMes).minus(cuota);
    puntos.push({ mes, flujo: num(flujo.minus(cuota)), perdida: num(perdidaMes), saldo: num(saldo) });
  }
  return puntos;
}

export function resumenCaja(puntos: PuntoCaja[]): { saldoMinimo: number; brecha: number; primerMesAgotamiento: number | null } {
  let min = Infinity;
  let primer: number | null = null;
  for (const pt of puntos) {
    if (pt.saldo < min) min = pt.saldo;
    if (primer === null && pt.saldo < 0) primer = pt.mes;
  }
  return { saldoMinimo: min, brecha: num(dmax(d(0), d(-min))), primerMesAgotamiento: primer };
}

function nivelEscenario(flujo: number, brecha: number): Nivel {
  if (flujo >= 0 && brecha === 0) return "verde";
  if (flujo < 0 && brecha > 0) return "rojo";
  return "ambar";
}

const pp = (x: Dec, base: Dec): number | null => (base.isZero() ? null : num(x.div(base).times(100)));

export function calcularEscenario(
  e: EntradaCompleta,
  id: EscenarioId,
  riesgo: Riesgo,
  s: Supuestos,
  ajustes?: Partial<ParametrosEscenario>,
): ResultadoEscenario {
  const p = parametrosEscenario(e.sector, riesgo, id, s, ajustes);
  const f = flujoMensual(e, p);
  const horizonte = Math.max(s.horizonteMeses, p.duracionMeses, p.mesPerdida);
  const proyeccion = proyectarCaja(e, p, { horizonteMeses: horizonte });
  const { saldoMinimo, brecha, primerMesAgotamiento } = resumenCaja(proyeccion);
  const cajaTrasPerdida = proyeccion[0]!.saldo;
  const flujo = num(f.flujo);
  const autonomiaMeses = flujo < 0 ? num(dmax(d(0), d(cajaTrasPerdida)).div(f.flujo.abs())) : null;
  const nivel = nivelEscenario(flujo, brecha);
  const explicacion =
    nivel === "verde"
      ? "El flujo se mantiene positivo y la caja no se agota en el horizonte."
      : nivel === "ambar"
        ? flujo < 0
          ? "El flujo es negativo, pero la caja alcanza para cubrir el período del shock."
          : "El flujo es positivo, pero la pérdida extraordinaria deja la caja en negativo."
        : `El flujo es negativo y la caja se agota${primerMesAgotamiento !== null ? ` en el mes ${primerMesAgotamiento}` : ""}.`;
  return {
    id,
    riesgo,
    parametros: p,
    factorOperacion: num(f.factorOperacion),
    ventas: num(f.ventas),
    costosVariables: num(f.cv),
    costosFijos: e.costosFijosMensuales,
    margenOperativo: num(f.margen),
    flujoLibre: flujo,
    margenCajaPct: pp(f.flujo, f.ventas),
    ratioServicioDeudaPct: pp(d(e.cuotaActual), f.ventas),
    autonomiaMeses,
    autonomiaEstado: autonomiaMeses === null ? "no_se_agota" : "se_agota",
    capacidadNuevaCuota: num(dmax(d(0), f.flujo.times(s.factorSeguridad))),
    proyeccion,
    saldoInicialTrasPerdida: cajaTrasPerdida,
    saldoMinimo,
    brecha,
    primerMesAgotamiento,
    nivel,
    explicacion,
  };
}

export function calcularEscenarios(
  e: EntradaCompleta,
  riesgo: Riesgo,
  s: Supuestos,
  ajustes?: AjustesEscenarios,
): Record<EscenarioId, ResultadoEscenario> {
  return Object.fromEntries(ESCENARIOS.map((id) => [id, calcularEscenario(e, id, riesgo, s, ajustes?.[id])])) as Record<
    EscenarioId,
    ResultadoEscenario
  >;
}
