import {
  bloqueoPreaprobacion,
  evaluarCartera,
  evaluarCliente,
  indicadoresEstado,
  type ClienteEvaluado,
  type Decisiones,
  type Periodo,
} from "@ayni/financial-engine";
import { conflict, notFound } from "../lib/errors";
import { buscarCliente, fixtures } from "../repositories/fixtures";
import type { SesionDemo } from "../repositories/sessions";

export function resumenCliente(ce: ClienteEvaluado) {
  const { cliente: c, evaluacion: ev } = ce;
  return {
    id: c.id,
    nombre: c.nombre,
    ubigeo: c.ubigeo,
    distrito: c.distrito,
    provincia: c.provincia,
    sector: c.sector,
    riesgoPrincipal: c.riesgoPrincipal,
    nivelAlerta: ce.nivelAlerta,
    nivelDiagnostico: ev.diagnostico.nivel,
    decisionFinanciamiento: ev.financiamiento.decision,
    monto: ev.financiamiento.monto,
    cuota: ev.financiamiento.cuota,
    flujoLibre: ev.escenarios?.severo.flujoLibre ?? null,
    brecha: ev.escenarios?.severo.brecha ?? null,
    preaprobable: bloqueoPreaprobacion(ce) === null,
    bloqueo: bloqueoPreaprobacion(ce),
    decisionSimulada: ce.decision,
    esDemo: true,
  };
}

const decisionesDe = (s?: SesionDemo): Decisiones => s?.decisiones ?? {};

export function listarCartera(
  f: { periodo: Periodo; distrito?: string; provincia?: string; sector?: string; nivel?: string },
  sesion?: SesionDemo,
) {
  return evaluarCartera(fixtures.cartera, f.periodo, fixtures.supuestos, fixtures.alertas, decisionesDe(sesion))
    .filter(
      (c) =>
        (!f.distrito || c.cliente.distrito === f.distrito) &&
        (!f.provincia || c.cliente.provincia === f.provincia) &&
        (!f.sector || c.cliente.sector === f.sector) &&
        (!f.nivel || c.nivelAlerta === f.nivel),
    )
    .map(resumenCliente);
}

export function detalleCliente(id: string, periodo: Periodo, sesion?: SesionDemo) {
  const c = buscarCliente(id);
  if (!c) throw notFound(`No existe el cliente ficticio ${id}`);
  const ce = evaluarCliente(c, periodo, fixtures.supuestos, fixtures.alertas, decisionesDe(sesion));
  return { ...resumenCliente(ce), cliente: c, evaluacion: ce.evaluacion };
}

export function preaprobar(id: string, periodo: Periodo, sesion: SesionDemo) {
  const c = buscarCliente(id);
  if (!c) throw notFound(`No existe el cliente ficticio ${id}`);
  if (sesion.decisiones[id]) throw conflict("El cliente ya tiene una decisión simulada en esta sesión");
  const ce = evaluarCliente(c, periodo, fixtures.supuestos, fixtures.alertas, sesion.decisiones);
  const bloqueo = bloqueoPreaprobacion(ce);
  if (bloqueo) throw conflict(bloqueo, [{ decision: ce.evaluacion.financiamiento.decision }]);
  const decision = { tipo: "preaprobado" as const, monto: ce.evaluacion.financiamiento.monto!, fecha: new Date().toISOString() };
  sesion.decisiones[id] = decision;
  return { id, decision, aviso: "Preaprobación SIMULADA. No es una aprobación crediticia real." };
}

export function reprogramar(id: string, sesion: SesionDemo) {
  const c = buscarCliente(id);
  if (!c) throw notFound(`No existe el cliente ficticio ${id}`);
  if (sesion.decisiones[id]) throw conflict("El cliente ya tiene una decisión simulada en esta sesión");
  if (!(c.cuotaActual > 0)) throw conflict("El cliente no tiene una cuota vigente que reprogramar");
  const decision = { tipo: "reprogramacion" as const, monto: c.cuotaActual, fecha: new Date().toISOString() };
  sesion.decisiones[id] = decision;
  return { id, decision, aviso: "Reprogramación SIMULADA. No modifica ningún crédito real." };
}

export function indicadores(periodo: Periodo, sesion?: SesionDemo) {
  const ev = evaluarCartera(fixtures.cartera, periodo, fixtures.supuestos, fixtures.alertas, decisionesDe(sesion));
  return indicadoresEstado(ev, periodo, fixtures.alertas);
}
