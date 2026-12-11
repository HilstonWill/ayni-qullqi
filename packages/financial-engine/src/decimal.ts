import Decimal from "decimal.js";

/** Instancia propia (no modifica la configuración global de Decimal.js de quien importe el paquete). */
export const Dec = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });
export type Dec = InstanceType<typeof Dec>;

export const d = (x: Decimal.Value): Dec => new Dec(x);
export const num = (x: Dec): number => x.toNumber();

/** Redondeo a céntimos (solo para presentar o para cronogramas). */
export function r2(x: number | Dec): number {
  return new Dec(x).toDecimalPlaces(2, Decimal.ROUND_HALF_UP).toNumber();
}

/** Importe como cadena decimal de dos posiciones (contrato API). */
export function importe(x: number | null | undefined): string | null {
  if (x === null || x === undefined || !Number.isFinite(x)) return null;
  return new Dec(x).toFixed(2, Decimal.ROUND_HALF_UP);
}

export const dmax = (a: Dec, b: Dec): Dec => (a.gt(b) ? a : b);
export const dmin = (a: Dec, b: Dec): Dec => (a.lt(b) ? a : b);
