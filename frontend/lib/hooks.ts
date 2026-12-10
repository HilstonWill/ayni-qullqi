"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { nivelDistrito } from "@/lib/alerts/rules";
import { recomendar } from "@/lib/engine/recommend";
import type { Nivel, ResultadoPrueba, Supuestos } from "@/lib/engine/types";
import { useAyni } from "@/store/useAyni";
import { useDatos, type Cliente } from "@/store/useDatos";

export function useSupuestos(): Supuestos {
  const propios = useAyni((s) => s.supuestos);
  const base = useDatos((s) => s.supuestosBase);
  return propios ?? base;
}

export interface ResultadoMype extends ResultadoPrueba {
  nivelDistrito: Nivel;
  distrito: string;
  provincia: string;
}

/** Prueba de estrés de la MYPE cargada en /mype (se recalcula en vivo, en el navegador). */
export function useResultadoMype(): ResultadoMype {
  const entrada = useAyni((s) => s.entrada);
  const ubigeo = useAyni((s) => s.ubigeoMype);
  const mes = useAyni((s) => s.mes);
  const alertas = useDatos((s) => s.alertas);
  const supuestos = useSupuestos();
  return useMemo(() => {
    const nivel = nivelDistrito(alertas, ubigeo, mes);
    const a = alertas.find((x) => x.ubigeo === ubigeo);
    return { ...recomendar(entrada, nivel, supuestos), nivelDistrito: nivel, distrito: a?.distrito ?? "—", provincia: a?.provincia ?? "—" };
  }, [entrada, ubigeo, mes, alertas, supuestos]);
}

export interface ClienteEvaluado extends Cliente, ResultadoPrueba {
  nivelDistrito: Nivel;
  nuevo?: boolean;
}

/** Cartera de la Caja evaluada con los supuestos y el mes de alerta actuales. Incluye la MYPE "NUEVA". */
export function useCartera(): ClienteEvaluado[] {
  const cartera = useDatos((s) => s.cartera);
  const alertas = useDatos((s) => s.alertas);
  const mes = useAyni((s) => s.mes);
  const supuestos = useSupuestos();
  const mypeCargada = useAyni((s) => s.mypeCargada);
  const consentimiento = useAyni((s) => s.consentimiento);
  const entrada = useAyni((s) => s.entrada);
  const ubigeo = useAyni((s) => s.ubigeoMype);
  const nombre = useAyni((s) => s.nombreMype);

  return useMemo(() => {
    const lista: ClienteEvaluado[] = cartera.map((c) => {
      const n = nivelDistrito(alertas, c.ubigeo, mes);
      return { ...c, ...recomendar(c, n, supuestos), nivelDistrito: n };
    });
    if (mypeCargada && consentimiento && entrada.ventasMensuales > 0) {
      const a = alertas.find((x) => x.ubigeo === ubigeo);
      const n = nivelDistrito(alertas, ubigeo, mes);
      lista.unshift({
        ...entrada,
        id: "NUEVA",
        nombre: nombre || "MYPE de la mesa",
        ubigeo,
        distrito: a?.distrito ?? "—",
        provincia: a?.provincia ?? "—",
        ...recomendar(entrada, n, supuestos),
        nivelDistrito: n,
        nuevo: true,
      });
    }
    return lista;
  }, [cartera, alertas, mes, supuestos, mypeCargada, consentimiento, entrada, ubigeo, nombre]);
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
