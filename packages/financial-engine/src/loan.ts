// Crédito: sistema francés con gracia total (intereses capitalizados). Funciones puras.
import { creditoSchema, type CreditoInput } from "./schemas";
import { d, Dec, num, r2 } from "./decimal";
import type { FilaCronograma, SimulacionCredito } from "./types";

/** i = (1 + TEA)^(1/12) − 1. TEA en decimal (0.30 = 30 %). No es TCEA. */
export function tasaMensualDec(tea: number): Dec {
  return d(1).plus(tea).pow(d(1).div(12)).minus(1);
}
export const tasaMensual = (tea: number): number => num(tasaMensualDec(tea));

function cuotaDec(p: Dec, n: number, i: Dec): Dec {
  if (n <= 0) throw new RangeError("El plazo de amortización debe ser mayor que 0");
  if (p.lte(0)) return d(0);
  if (i.isZero()) return p.div(n);
  return p.times(i).div(d(1).minus(d(1).plus(i).pow(-n)));
}

/** cuota = P × i / (1 − (1 + i)^(−n)); con tasa cero, P / n. */
export function cuotaFrancesa(principal: number, n: number, i: number): number {
  return num(cuotaDec(d(principal), n, d(i)));
}

/** Pef = P × (1 + i)^gracia. */
export function principalEfectivo(principal: number, gracia: number, i: number): number {
  return num(d(principal).times(d(1).plus(i).pow(gracia)));
}

/** Cuota tras una gracia total: Pef amortizado en (plazo − gracia) meses. */
export function cuotaConGracia(principal: number, plazo: number, gracia: number, i: number): number {
  if (gracia < 0 || gracia >= plazo) throw new RangeError("La gracia debe ser ≥ 0 y menor que el plazo");
  return num(cuotaDec(d(principalEfectivo(principal, gracia, i)), plazo - gracia, d(i)));
}

/** Valor presente de una cuota constante en n meses. */
export function valorPresente(cuota: number, n: number, i: number): number {
  if (n <= 0 || cuota <= 0) return 0;
  const id = d(i);
  if (id.isZero()) return num(d(cuota).times(n));
  return num(d(cuota).times(d(1).minus(d(1).plus(id).pow(-n))).div(id));
}

/** Principal máximo para que la cuota tras la gracia no supere `cuotaObjetivo` (descuenta la capitalización). */
export function montoMaximo(cuotaObjetivo: number, plazo: number, gracia: number, i: number): number {
  if (gracia >= plazo) return 0;
  return num(d(valorPresente(cuotaObjetivo, plazo - gracia, i)).div(d(1).plus(i).pow(gracia)));
}

export function redondearAbajo100(x: number): number {
  return Math.max(0, Math.floor(x / 100) * 100);
}

/** Simulación completa con cronograma. Valida con Zod (lanza ZodError si es inválida). */
export function simularCredito(input: CreditoInput): SimulacionCredito {
  const c = creditoSchema.parse(input);
  const i = tasaMensualDec(c.tea);
  const n = c.plazoMeses - c.graciaMeses;
  const pef = d(c.monto).times(d(1).plus(i).pow(c.graciaMeses));
  const cuota = r2(cuotaDec(pef, n, i));

  const cronograma: FilaCronograma[] = [];
  let saldo = d(c.monto);
  for (let mes = 1; mes <= c.plazoMeses; mes++) {
    const saldoInicial = saldo;
    const interes = d(r2(saldo.times(i)));
    if (mes <= c.graciaMeses) {
      saldo = saldo.plus(interes);
      cronograma.push({ mes, saldoInicial: r2(saldoInicial), interes: num(interes), amortizacion: 0, cuota: 0, saldoFinal: r2(saldo), enGracia: true });
      continue;
    }
    const ultima = mes === c.plazoMeses;
    // Última cuota ajustada por redondeo para que el saldo termine en cero.
    const cuotaMes = ultima ? saldo.plus(interes) : d(cuota);
    const amort = cuotaMes.minus(interes);
    saldo = saldo.minus(amort);
    cronograma.push({
      mes,
      saldoInicial: r2(saldoInicial),
      interes: num(interes),
      amortizacion: r2(amort),
      cuota: r2(cuotaMes),
      saldoFinal: r2(saldo),
      enGracia: false,
    });
  }
  const totalCuotas = cronograma.reduce((a, f) => a.plus(f.cuota), d(0));
  return {
    monto: c.monto,
    tea: c.tea,
    tasaMensual: num(i),
    plazoMeses: c.plazoMeses,
    graciaMeses: c.graciaMeses,
    principalEfectivo: r2(pef),
    cuota,
    cronograma,
    totalPagado: r2(totalCuotas.plus(c.comisiones).plus(c.seguros)),
    totalIntereses: r2(totalCuotas.minus(c.monto)),
    comisiones: c.comisiones,
    seguros: c.seguros,
  };
}
