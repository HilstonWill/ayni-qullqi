"use client";
import {
  ALERTAS,
  SUPUESTOS_BASE,
  evaluar,
  nivelAlerta,
  type Nivel,
  type ResultadoEvaluacion,
  type Supuestos,
} from "@ayni/financial-engine";
import { useEffect, useMemo, useRef, useState } from "react";
import { useMype } from "@/store/mype";
import { useDemo } from "@/store/useDemo";
import { useSupuestosEditados } from "@/store/useSupuestos";

export function useSupuestos(): Supuestos {
  return useSupuestosEditados((s) => s.editados) ?? SUPUESTOS_BASE;
}

export interface AlertaMype {
  nivel: Nivel;
  distrito: string;
  provincia: string;
}

export function useAlertaMype(): AlertaMype {
  const ubigeo = useMype((s) => s.perfil.ubigeo);
  const periodo = useDemo((s) => s.periodo);
  return useMemo(() => {
    const a = ALERTAS.find((x) => x.ubigeo === ubigeo);
    return { nivel: nivelAlerta(ubigeo, periodo), distrito: a?.distrito ?? "—", provincia: a?.provincia ?? "—" };
  }, [ubigeo, periodo]);
}

/** Evaluación de la MYPE activa: SIEMPRE en el navegador (motor compartido). Nunca se envía a la API. */
export function useEvaluacionMype(): ResultadoEvaluacion & { alerta: AlertaMype; ms: number } {
  const entrada = useMype((s) => s.entrada);
  const riesgo = useMype((s) => s.riesgo);
  const ajustes = useMype((s) => s.ajustes);
  const supuestos = useSupuestos();
  const alerta = useAlertaMype();
  return useMemo(() => {
    const t0 = typeof performance !== "undefined" ? performance.now() : 0;
    const r = evaluar({ entrada, riesgo, nivelAlerta: alerta.nivel, supuestos, ajustes });
    const ms = typeof performance !== "undefined" ? performance.now() - t0 : 0;
    return { ...r, alerta, ms };
  }, [entrada, riesgo, ajustes, supuestos, alerta]);
}

/** Número que "sube" suavemente hasta su nuevo valor (microinteracción al recalcular). */
export function useNumeroAnimado(objetivo: number, ms = 350): number {
  const [valor, setValor] = useState(objetivo);
  const desde = useRef(objetivo);
  useEffect(() => {
    const inicio = performance.now();
    const origen = desde.current;
    if (origen === objetivo) return;
    let raf = 0;
    const paso = (t: number) => {
      const k = Math.min(1, (t - inicio) / ms);
      const v = origen + (objetivo - origen) * (1 - Math.pow(1 - k, 3));
      setValor(v);
      desde.current = v;
      if (k < 1) raf = requestAnimationFrame(paso);
    };
    raf = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(raf);
  }, [objetivo, ms]);
  return valor;
}

export function useMontado(): boolean {
  const [m, setM] = useState(false);
  useEffect(() => setM(true), []);
  return m;
}
