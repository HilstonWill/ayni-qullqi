// Calendario de pagos según temporada. Cálculo local con los datos declarados por el empresario;
// no usa porcentajes inventados: si no declara ventas por temporada, usa su mes normal.

export const MESES = ["Ene", "Feb", "Mar", "Abr", "May", "Jun", "Jul", "Ago", "Set", "Oct", "Nov", "Dic"] as const;
export const MESES_LARGO = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto", "setiembre", "octubre", "noviembre", "diciembre"] as const;

export interface EntradaCalendario {
  mesesAlta: number[];
  ventasNormal: number;
  ventasAlta: number | null | undefined;
  ventasBaja: number | null | undefined;
  costosVariablesPct: number;
  costosFijos: number;
  cuotaActual: number;
  cuotaNueva: number;
}

export interface MesCalendario {
  mes: number;
  alta: boolean;
  ventas: number;
  flujo: number;
}

export interface ResultadoCalendario {
  meses: MesCalendario[];
  mesesDeficit: number[];
  /** Lo que falta en total en los meses en rojo. */
  faltante: number;
  /** Cuánto guardar en cada mes de temporada alta para cubrir los meses en rojo (null si no hay meses altos). */
  ahorroPorMesAlto: number | null;
  /** ¿Lo que sobra en temporada alta alcanza para cubrir lo que falta? */
  alcanzaConAhorro: boolean;
  flujoAnual: number;
}

const r2 = (n: number) => Math.round(n * 100) / 100;

export function calcularCalendario(e: EntradaCalendario): ResultadoCalendario {
  const altas = new Set(e.mesesAlta.filter((m) => m >= 1 && m <= 12));
  const meses: MesCalendario[] = Array.from({ length: 12 }, (_, i) => {
    const mes = i + 1;
    const alta = altas.has(mes);
    const ventas = (alta ? e.ventasAlta : e.ventasBaja) ?? e.ventasNormal;
    const flujo = r2(ventas * (1 - e.costosVariablesPct) - e.costosFijos - e.cuotaActual - e.cuotaNueva);
    return { mes, alta, ventas, flujo };
  });
  const deficit = meses.filter((m) => m.flujo < 0);
  const faltante = r2(deficit.reduce((a, m) => a - m.flujo, 0));
  const mesesAltos = meses.filter((m) => m.alta);
  const sobranteAlto = mesesAltos.reduce((a, m) => a + Math.max(0, m.flujo), 0);
  return {
    meses,
    mesesDeficit: deficit.map((m) => m.mes),
    faltante,
    ahorroPorMesAlto: mesesAltos.length ? Math.ceil(faltante / mesesAltos.length) : null,
    alcanzaConAhorro: sobranteAlto >= faltante,
    flujoAnual: r2(meses.reduce((a, m) => a + m.flujo, 0)),
  };
}

/** «abril a setiembre» a partir de una lista de meses; agrupa tramos seguidos (también dic→ene). */
export function textoMesesAlta(meses: number[]): string {
  const set = new Set(meses);
  if (set.size === 0) return "";
  if (set.size === 12) return "todo el año";
  // Empieza en un mes alto cuyo mes anterior no lo es, y recorre el año una vez.
  const inicio = Array.from({ length: 12 }, (_, i) => i + 1).find((m) => set.has(m) && !set.has(m === 1 ? 12 : m - 1))!;
  const tramos: string[] = [];
  let desde: number | null = null;
  for (let k = 0; k <= 12; k++) {
    const m = ((inicio - 1 + k) % 12) + 1;
    const en = k < 12 && set.has(m);
    if (en && desde === null) desde = m;
    if (!en && desde !== null) {
      const hasta = m === 1 ? 12 : m - 1;
      tramos.push(desde === hasta ? MESES_LARGO[desde - 1]! : `${MESES_LARGO[desde - 1]} a ${MESES_LARGO[hasta - 1]}`);
      desde = null;
    }
  }
  return tramos.join(" y ");
}
