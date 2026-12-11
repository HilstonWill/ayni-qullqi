// Cartera ficticia evaluada e indicadores del Estado, derivados de la MISMA cartera. Funciones puras.
import { nivelAlerta, type Alerta, type ClienteFicticio, type Periodo } from "./fixtures";
import { evaluar } from "./recommend";
import type { Nivel, ResultadoEvaluacion, Riesgo, Supuestos } from "./types";

export type TipoDecision = "preaprobado" | "reprogramacion";
export interface DecisionSimulada {
  tipo: TipoDecision;
  monto: number;
  fecha: string; // ISO 8601 UTC
}
export type Decisiones = Record<string, DecisionSimulada>;

export interface ClienteEvaluado {
  cliente: ClienteFicticio;
  nivelAlerta: Nivel;
  evaluacion: ResultadoEvaluacion;
  decision: DecisionSimulada | null;
}

export function evaluarCliente(c: ClienteFicticio, periodo: Periodo, s: Supuestos, alertas: Alerta[], decisiones: Decisiones = {}): ClienteEvaluado {
  const nivel = nivelAlerta(c.ubigeo, periodo, alertas);
  return {
    cliente: c,
    nivelAlerta: nivel,
    evaluacion: evaluar({ entrada: c, riesgo: c.riesgoPrincipal, nivelAlerta: nivel, supuestos: s }),
    decision: decisiones[c.id] ?? null,
  };
}

export function evaluarCartera(cartera: ClienteFicticio[], periodo: Periodo, s: Supuestos, alertas: Alerta[], decisiones: Decisiones = {}): ClienteEvaluado[] {
  return cartera.map((c) => evaluarCliente(c, periodo, s, alertas, decisiones));
}

/** Motivo por el que no se puede preaprobar (null = se puede). */
export function bloqueoPreaprobacion(ce: ClienteEvaluado): string | null {
  const f = ce.evaluacion.financiamiento;
  if (f.decision === "datos_insuficientes") return "Datos insuficientes: no se puede preaprobar.";
  if (ce.evaluacion.escenarios?.severo.flujoLibre !== undefined && ce.evaluacion.escenarios.severo.flujoLibre < 0)
    return "El escenario severo es deficitario: se bloquea la preaprobación.";
  if (!f.preaprobable || f.monto === null) return "La evaluación no sugiere crédito (fortalecimiento o evaluación adicional).";
  return null;
}

export interface IndicadoresDistrito {
  ubigeo: string;
  distrito: string;
  provincia: string;
  nivelAlerta: Nivel;
  mypes: number;
  enRiesgo: number;
  conDeficitSevero: number;
  brecha: number;
  respaldadas: number;
}

export interface IndicadoresEstado {
  periodo: Periodo;
  total: number;
  diagnosticadas: number;
  enRiesgo: number;
  conDeficitSevero: number;
  brechaAgregada: number;
  respaldoSimulado: number;
  montoPreaprobado: number;
  /** respaldoSimulado (en distritos con alerta) / enRiesgo. null si no hay MYPE en riesgo. */
  cobertura: number | null;
  coberturaDenominador: string;
  porDistrito: IndicadoresDistrito[];
  porRiesgo: Partial<Record<Riesgo, number>>;
  distritosConAlerta: Record<Nivel, number>;
  nota: string;
}

export function indicadoresEstado(evaluados: ClienteEvaluado[], periodo: Periodo, alertas: Alerta[]): IndicadoresEstado {
  const enRiesgo = evaluados.filter((c) => c.nivelAlerta !== "verde");
  const deficit = evaluados.filter((c) => (c.evaluacion.escenarios?.severo.flujoLibre ?? 0) < 0);
  const respaldados = evaluados.filter((c) => c.decision);
  const porDistrito = new Map<string, IndicadoresDistrito>();
  for (const a of alertas) {
    porDistrito.set(a.ubigeo, {
      ubigeo: a.ubigeo,
      distrito: a.distrito,
      provincia: a.provincia,
      nivelAlerta: a.niveles[periodo],
      mypes: 0,
      enRiesgo: 0,
      conDeficitSevero: 0,
      brecha: 0,
      respaldadas: 0,
    });
  }
  const porRiesgo: Partial<Record<Riesgo, number>> = {};
  for (const c of evaluados) {
    const x = porDistrito.get(c.cliente.ubigeo);
    porRiesgo[c.cliente.riesgoPrincipal] = (porRiesgo[c.cliente.riesgoPrincipal] ?? 0) + 1;
    if (!x) continue;
    x.mypes++;
    if (c.nivelAlerta !== "verde") x.enRiesgo++;
    if ((c.evaluacion.escenarios?.severo.flujoLibre ?? 0) < 0) x.conDeficitSevero++;
    x.brecha += c.evaluacion.escenarios?.severo.brecha ?? 0;
    if (c.decision) x.respaldadas++;
  }
  const distritosConAlerta: Record<Nivel, number> = { verde: 0, ambar: 0, rojo: 0 };
  for (const a of alertas) distritosConAlerta[a.niveles[periodo]]++;
  const respaldadosEnRiesgo = enRiesgo.filter((c) => c.decision).length;
  return {
    periodo,
    total: evaluados.length,
    diagnosticadas: evaluados.filter((c) => c.evaluacion.diagnostico.estado === "completo").length,
    enRiesgo: enRiesgo.length,
    conDeficitSevero: deficit.length,
    brechaAgregada: evaluados.reduce((a, c) => a + (c.evaluacion.escenarios?.severo.brecha ?? 0), 0),
    respaldoSimulado: respaldados.length,
    montoPreaprobado: respaldados.filter((c) => c.decision!.tipo === "preaprobado").reduce((a, c) => a + c.decision!.monto, 0),
    cobertura: enRiesgo.length ? respaldadosEnRiesgo / enRiesgo.length : null,
    coberturaDenominador: `MYPE con respaldo simulado en distritos con alerta ámbar o roja / ${enRiesgo.length} MYPE ficticias en esos distritos`,
    porDistrito: [...porDistrito.values()],
    porRiesgo,
    distritosConAlerta,
    nota: "Indicadores de demostración derivados de la cartera ficticia. Una preaprobación simulada no es protección real ni mora evitada comprobada.",
  };
}
