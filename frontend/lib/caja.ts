"use client";
// Cartera de la Caja: remota (API, sesión demo) si hay conexión y supuestos base; si no, local con el motor compartido.
import {
  ALERTAS,
  CARTERA,
  bloqueoPreaprobacion,
  evaluarCartera,
  indicadoresEstado,
  type ClienteEvaluado,
  type DecisionSimulada,
  type IndicadoresEstado,
} from "@ayni/financial-engine";
import { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "@/components/ui/toast";
import { ApiError, apiGet, apiPost } from "@/lib/api/client";
import { accionSchema, carteraSchema, indicadoresSchema, type FilaCartera } from "@/lib/api/schemas";
import { useSupuestos } from "@/lib/hooks";
import { useConexion } from "@/store/useConexion";
import { useDemo } from "@/store/useDemo";
import { useSupuestosEditados } from "@/store/useSupuestos";

export type OrigenCaja = "remoto" | "local";

export function filaDesdeEvaluado(ce: ClienteEvaluado): FilaCartera {
  const { cliente: c, evaluacion: ev } = ce;
  const bloqueo = bloqueoPreaprobacion(ce);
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
    preaprobable: bloqueo === null,
    bloqueo,
    decisionSimulada: ce.decision,
    esDemo: true,
  };
}

function useRemotoDisponible(): boolean {
  const estado = useConexion((s) => s.estado);
  const editados = useSupuestosEditados((s) => s.editados);
  return estado === "conectado" && !editados;
}

export function useEvaluadosLocal(): ClienteEvaluado[] {
  const periodo = useDemo((s) => s.periodo);
  const decisiones = useDemo((s) => s.decisiones);
  const s = useSupuestos();
  return useMemo(() => evaluarCartera(CARTERA, periodo, s, ALERTAS, decisiones), [periodo, s, decisiones]);
}

export function useCartera(): { filas: FilaCartera[]; origen: OrigenCaja; cargando: boolean } {
  const local = useEvaluadosLocal();
  const remoto = useRemotoDisponible();
  const periodo = useDemo((s) => s.periodo);
  const decisiones = useDemo((s) => s.decisiones);
  const [filasRemotas, setFilasRemotas] = useState<FilaCartera[] | null>(null);
  const [cargando, setCargando] = useState(false);

  useEffect(() => {
    if (!remoto) {
      setFilasRemotas(null);
      return;
    }
    const ctrl = new AbortController();
    setCargando(true);
    (async () => {
      const token = await useConexion.getState().asegurarSesion();
      try {
        const { data } = await apiGet(`/portfolio?periodo=${periodo}`, carteraSchema, { token, signal: ctrl.signal });
        setFilasRemotas(data);
      } catch (e) {
        if (!ctrl.signal.aborted) {
          setFilasRemotas(null);
          if (!(e instanceof ApiError && e.status === 401)) useConexion.getState().marcarLocal();
        }
      } finally {
        if (!ctrl.signal.aborted) setCargando(false);
      }
    })();
    return () => ctrl.abort();
  }, [remoto, periodo, decisiones]);

  return useMemo(() => {
    if (remoto && filasRemotas) {
      // Las decisiones locales (espejo) prevalecen mientras se confirman en la sesión remota.
      const filas = filasRemotas.map((f) => ({ ...f, decisionSimulada: decisiones[f.id] ?? f.decisionSimulada }));
      return { filas, origen: "remoto" as const, cargando };
    }
    return { filas: local.map(filaDesdeEvaluado), origen: "local" as const, cargando };
  }, [remoto, filasRemotas, local, decisiones, cargando]);
}

/** Preaprobación o reprogramación SIMULADA sobre un fixture. Nunca recibe datos privados. */
export function useAccionCaja() {
  const setDecision = useDemo((s) => s.setDecision);
  const periodo = useDemo((s) => s.periodo);
  const remoto = useRemotoDisponible();
  return useCallback(
    async (fila: FilaCartera, tipo: DecisionSimulada["tipo"]) => {
      if (tipo === "preaprobado" && (!fila.preaprobable || fila.monto === null)) {
        toast("Preaprobación bloqueada", fila.bloqueo ?? "La evaluación no la permite.", "info");
        return false;
      }
      const local: DecisionSimulada = { tipo, monto: tipo === "preaprobado" ? fila.monto! : 0, fecha: new Date().toISOString() };
      if (!remoto) {
        setDecision(fila.id, local, true);
        toast(tipo === "preaprobado" ? "Preaprobación simulada (local)" : "Reprogramación simulada (local)", `${fila.nombre}. Se sincronizará si vuelve la conexión.`);
        return true;
      }
      try {
        const token = await useConexion.getState().asegurarSesion();
        const ruta = tipo === "preaprobado" ? `/portfolio/${fila.id}/preapproval?periodo=${periodo}` : `/portfolio/${fila.id}/reschedule`;
        const { data } = await apiPost(ruta, accionSchema, {}, { token });
        setDecision(fila.id, data.decision, false);
        toast(tipo === "preaprobado" ? "Preaprobación simulada registrada" : "Reprogramación simulada registrada", `${fila.nombre} · sesión remota`);
        return true;
      } catch (e) {
        if (e instanceof ApiError && e.status === 409) {
          toast("No se pudo registrar", e.message, "info");
          return false;
        }
        useConexion.getState().marcarLocal();
        setDecision(fila.id, local, true);
        toast("Sin conexión: guardado local", "Se reintentará al reconectar.", "info");
        return true;
      }
    },
    [remoto, periodo, setDecision],
  );
}

export function useIndicadoresEstado(): { ind: IndicadoresEstado; origen: OrigenCaja } {
  const local = useEvaluadosLocal();
  const periodo = useDemo((s) => s.periodo);
  const decisiones = useDemo((s) => s.decisiones);
  const remoto = useRemotoDisponible();
  const [remotos, setRemotos] = useState<IndicadoresEstado | null>(null);
  const indLocal = useMemo(() => indicadoresEstado(local, periodo, ALERTAS), [local, periodo]);
  const pendientes = useDemo((s) => s.pendientes.length);

  useEffect(() => {
    if (!remoto || pendientes > 0) {
      setRemotos(null);
      return;
    }
    const ctrl = new AbortController();
    (async () => {
      const token = await useConexion.getState().asegurarSesion();
      try {
        const { data } = await apiGet(`/state/indicators?periodo=${periodo}`, indicadoresSchema, { token, signal: ctrl.signal });
        setRemotos(data as unknown as IndicadoresEstado);
      } catch {
        if (!ctrl.signal.aborted) setRemotos(null);
      }
    })();
    return () => ctrl.abort();
  }, [remoto, periodo, decisiones, pendientes]);

  return remoto && remotos ? { ind: remotos, origen: "remoto" } : { ind: indLocal, origen: "local" };
}
