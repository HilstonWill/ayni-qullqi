// Prueba de estrés El Niño: 3 escenarios. Funciones puras.
import { ESCENARIOS, type EntradaMype, type EscenarioId, type Nivel, type ResultadoEscenario, type Supuestos } from "./types";

/**
 * Nivel por escenario (decisión de la demo, ver DECISIONES.md):
 *  verde: el flujo libre es ≥ 0 (el negocio se sostiene solo);
 *  ámbar: el flujo es negativo, pero la caja aguanta al menos `mesesAlertaCaja` meses;
 *  rojo:  la caja se agota antes.
 */
export function nivelEscenario(flujo: number, meses: number | "∞", mesesAlerta: number): Nivel {
  if (flujo >= 0 || meses === "∞") return "verde";
  return meses >= mesesAlerta ? "ambar" : "rojo";
}

export function calcularEscenario(e: EntradaMype, id: EscenarioId, s: Supuestos): ResultadoEscenario {
  const caida = s.caidas[e.sector][id];
  const alza = s.alzaCostos[id];
  const ventas = e.ventasMensuales * (1 - caida);
  const cv = e.costosVariablesPct * (1 + alza);
  const margenOperativo = ventas * (1 - cv) - e.costosFijosMensuales;
  const flujoLibre = margenOperativo - e.cuotaActual;
  const mesesQueAguantaCaja: number | "∞" = flujoLibre >= 0 ? "∞" : e.cajaDisponible / Math.abs(flujoLibre);
  const cuotaMaximaPagable = Math.max(0, flujoLibre * s.factorSeguridad);
  return {
    id,
    ventas,
    costosVariablesPct: cv,
    margenOperativo,
    flujoLibre,
    mesesQueAguantaCaja,
    cuotaMaximaPagable,
    nivel: nivelEscenario(flujoLibre, mesesQueAguantaCaja, s.mesesAlertaCaja),
  };
}

export function calcularEscenarios(e: EntradaMype, s: Supuestos): Record<EscenarioId, ResultadoEscenario> {
  return Object.fromEntries(ESCENARIOS.map((id) => [id, calcularEscenario(e, id, s)])) as Record<
    EscenarioId,
    ResultadoEscenario
  >;
}

/** Evolución del saldo de caja mes a mes (para el gráfico), con una cuota nueva opcional. */
export function evolucionCaja(
  e: EntradaMype,
  s: Supuestos,
  meses = 12,
  cuotaNueva = 0,
  graciaMeses = 0,
): Array<{ mes: number } & Record<EscenarioId, number>> {
  const esc = calcularEscenarios(e, s);
  const filas: Array<{ mes: number } & Record<EscenarioId, number>> = [];
  const saldo: Record<EscenarioId, number> = { normal: e.cajaDisponible, moderada: e.cajaDisponible, fuerte: e.cajaDisponible };
  filas.push({ mes: 0, ...saldo });
  for (let m = 1; m <= meses; m++) {
    const cuota = m > graciaMeses ? cuotaNueva : 0;
    for (const id of ESCENARIOS) saldo[id] = saldo[id] + esc[id].flujoLibre - cuota;
    filas.push({ mes: m, normal: Math.round(saldo.normal), moderada: Math.round(saldo.moderada), fuerte: Math.round(saldo.fuerte) });
  }
  return filas;
}
