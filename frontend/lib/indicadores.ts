"use client";
import { useMemo } from "react";
import type { ConteoDistrito } from "@/components/map/DistrictMapClient";
import { useCartera, useSupuestos, type ClienteEvaluado } from "@/lib/hooks";
import { SECTORES_AGRO } from "@/lib/labels";
import { useAyni } from "@/store/useAyni";

export interface Indicadores {
  cartera: ClienteEvaluado[];
  enRiesgo: ClienteEvaluado[];
  enRojos: ClienteEvaluado[];
  preaprobados: ClienteEvaluado[];
  reprogramados: ClienteEvaluado[];
  conRespaldo: number;
  cobertura: number; // 0–1
  montoPreaprobado: number;
  moraEvitada: number;
  garantiaMovilizada: number;
  conteos: ConteoDistrito;
}

/** Indicadores compartidos por el tablero de la Caja y el del Estado. Todos son DEMO. */
export function useIndicadores(): Indicadores {
  const cartera = useCartera();
  const estados = useAyni((s) => s.estados);
  const s = useSupuestos();

  return useMemo(() => {
    const enRiesgo = cartera.filter((c) => c.nivelDistrito !== "verde");
    const enRojos = cartera.filter((c) => c.nivelDistrito === "rojo");
    const preaprobados = cartera.filter((c) => estados[c.id]?.tipo === "preaprobado");
    const reprogramados = cartera.filter((c) => estados[c.id]?.tipo === "reprogramacion");
    const respaldados = [...preaprobados, ...reprogramados];
    const montoPreaprobado = preaprobados.reduce((a, c) => a + (estados[c.id]?.monto ?? 0), 0);
    // Mora evitada (supuesto): % de la cartera vigente de los clientes respaldados que caería en mora sin respaldo.
    const moraEvitada = respaldados.reduce((a, c) => a + (c.ultimoCreditoMonto ?? 0) * s.moraEvitadaPct, 0);
    const garantiaMovilizada = preaprobados.reduce(
      (a, c) => a + (estados[c.id]?.monto ?? 0) * (SECTORES_AGRO.includes(c.sector) ? s.garantiaPctAgro : s.garantiaPctOtros),
      0,
    );
    const conteos: ConteoDistrito = {};
    for (const c of cartera) {
      const x = (conteos[c.ubigeo] ??= { riesgo: 0, protegidas: 0 });
      if (c.nivelDistrito !== "verde") x.riesgo++;
      if (estados[c.id]) x.protegidas++;
    }
    const protegidosEnRiesgo = enRiesgo.filter((c) => estados[c.id]).length;
    return {
      cartera,
      enRiesgo,
      enRojos,
      preaprobados,
      reprogramados,
      conRespaldo: respaldados.length,
      cobertura: enRiesgo.length ? protegidosEnRiesgo / enRiesgo.length : 0,
      montoPreaprobado,
      moraEvitada,
      garantiaMovilizada,
      conteos,
    };
  }, [cartera, estados, s]);
}
