import { cuotaFrancesa, tasaMensual } from "@ayni/financial-engine";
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

// ── Cuota fija frente a cuota según temporada ─────────────────────────────────
// Simula 12 meses mes a mes desde el primer mes después de la temporada alta, partiendo de los ahorros.
// La cuota por temporada: S/ 0 en los meses del golpe (alivio), una cuota menor en temporada baja y el resto
// en temporada alta, calculado para que pague el mismo préstamo a la misma tasa (valor presente igual).

export interface Golpe {
  meses: number[];
  /** Fracción: 0.3 = ventas 30 % abajo. */
  caidaVentas: number;
  /** Fracción: 0.1 = costos variables 10 % arriba. */
  alzaCostos: number;
}

/** El Niño golpea en verano (lluvias): diciembre a marzo, menos turismo y alza de insumos. */
export const GOLPE_EL_NINO: Golpe = { meses: [12, 1, 2, 3], caidaVentas: 0.3, alzaCostos: 0.1 };

export interface EntradaPlanes {
  mesesAlta: number[];
  ventasAlta: number;
  ventasBaja: number;
  costosVariablesPct: number;
  costosFijos: number;
  cuotaActual: number;
  ahorros: number;
  monto: number;
  tea: number;
  /** Cuota en meses de temporada baja (plan por temporada). null = la mitad de la cuota fija. */
  cuotaBaja: number | null;
  golpe: Golpe | null;
}

export interface PlanPago {
  cuotas: number[];
  saldos: number[];
  minimo: number;
  /** Mes (1–12) del saldo más bajo. */
  mesMinimo: number;
  /** Primer mes en que el saldo queda en negativo, o null. */
  primerRojo: number | null;
  total: number;
}

export interface ResultadoPlanes {
  /** Meses simulados en orden (1–12). */
  meses: number[];
  /** Lo que deja el negocio cada mes antes de pagar el préstamo nuevo. */
  flujoBase: number[];
  fija: PlanPago;
  temporada: PlanPago | null;
  cuotaFija: number;
  cuotaAlta: number | null;
  cuotaBaja: number;
  /** ¿El negocio pierde dinero en los meses del golpe aun sin deuda nueva? */
  pierdeSinDeuda: boolean;
  /** Ventas de cada mes simulado (con el golpe aplicado). */
  ventas: number[];
}

function armarPlan(meses: number[], flujoBase: number[], cuotas: number[], ahorros: number): PlanPago {
  const saldos: number[] = [];
  let saldo = ahorros;
  meses.forEach((_, k) => {
    saldo = r2(saldo + flujoBase[k]! - cuotas[k]!);
    saldos.push(saldo);
  });
  const minimo = Math.min(...saldos);
  const k = saldos.indexOf(minimo);
  const rojo = saldos.findIndex((s) => s < 0);
  return { cuotas, saldos, minimo, mesMinimo: meses[k]!, primerRojo: rojo >= 0 ? meses[rojo]! : null, total: r2(cuotas.reduce((a, c) => a + c, 0)) };
}

export function compararPlanes(e: EntradaPlanes): ResultadoPlanes {
  const altas = new Set(e.mesesAlta);
  // Empieza el mes siguiente al último mes alto (si no hay temporada, en enero).
  const ultimoAlto = [...altas].find((m) => !altas.has((m % 12) + 1));
  const inicio = ultimoAlto ? (ultimoAlto % 12) + 1 : 1;
  const meses = Array.from({ length: 12 }, (_, k) => ((inicio - 1 + k) % 12) + 1);
  const enGolpe = (m: number) => e.golpe !== null && e.golpe.meses.includes(m);

  const ventasMes: number[] = [];
  const flujoBase = meses.map((m) => {
    let ventas = altas.has(m) ? e.ventasAlta : e.ventasBaja;
    let cv = e.costosVariablesPct;
    if (enGolpe(m)) {
      ventas = ventas * (1 - e.golpe!.caidaVentas);
      cv = cv * (1 + e.golpe!.alzaCostos);
    }
    ventasMes.push(r2(ventas));
    return r2(ventas - ventas * cv - e.costosFijos - e.cuotaActual);
  });

  const i = tasaMensual(e.tea);
  const exacta = cuotaFrancesa(e.monto, 12, i);
  const cuotaFija = Math.round(exacta);
  const fija = armarPlan(meses, flujoBase, meses.map(() => exacta), e.ahorros);

  const cuotaBaja = e.cuotaBaja ?? Math.round(cuotaFija / 2 / 10) * 10;
  let temporada: PlanPago | null = null;
  let cuotaAlta: number | null = null;
  if (altas.size > 0 && altas.size < 12 && e.monto > 0) {
    const v = (t: number) => Math.pow(1 + i, -t);
    let pvBaja = 0;
    let sumaAlta = 0;
    meses.forEach((m, k) => {
      if (altas.has(m) && !enGolpe(m)) sumaAlta += v(k + 1);
      else if (!enGolpe(m)) pvBaja += cuotaBaja * v(k + 1);
    });
    if (sumaAlta > 0 && pvBaja < e.monto) {
      cuotaAlta = Math.round((e.monto - pvBaja) / sumaAlta);
      const cuotas = meses.map((m) => (enGolpe(m) ? 0 : altas.has(m) ? cuotaAlta! : cuotaBaja));
      temporada = armarPlan(meses, flujoBase, cuotas, e.ahorros);
    }
  }

  const pierdeSinDeuda = meses.some((m, k) => enGolpe(m) && flujoBase[k]! < 0);
  return { meses, flujoBase, fija, temporada, cuotaFija, cuotaAlta, cuotaBaja, pierdeSinDeuda, ventas: ventasMes };
}

/** Arma la entrada del comparador con los datos del empresario. */
export function entradaPlanes(
  perfil: { mesesAlta?: number[]; ventasAlta?: number | null; ventasBaja?: number | null; montoPlan?: number | null; cuotaBaja?: number | null },
  e: { ventasMensuales: number | null; costosVariablesPct: number | null; costosFijosMensuales: number | null; cuotaActual: number | null; cajaDisponible: number | null; ultimoCreditoMonto?: number | null; tea?: number | null },
  golpe: Golpe | null,
  montoSugerido: number | null,
): EntradaPlanes | null {
  if (e.ventasMensuales === null || e.costosVariablesPct === null || e.costosFijosMensuales === null) return null;
  const monto = perfil.montoPlan ?? montoSugerido ?? (e.ultimoCreditoMonto ? Math.round(e.ultimoCreditoMonto / 2 / 100) * 100 : 5000);
  return {
    mesesAlta: perfil.mesesAlta ?? [],
    ventasAlta: perfil.ventasAlta ?? e.ventasMensuales,
    ventasBaja: perfil.ventasBaja ?? e.ventasMensuales,
    costosVariablesPct: e.costosVariablesPct,
    costosFijos: e.costosFijosMensuales,
    cuotaActual: e.cuotaActual ?? 0,
    ahorros: e.cajaDisponible ?? 0,
    monto,
    tea: e.tea ?? 0.3,
    cuotaBaja: perfil.cuotaBaja ?? null,
    golpe,
  };
}
