// Cálculos de crédito (sistema francés). Funciones puras.

/** i = (1 + TEA)^(1/12) − 1 */
export function tasaMensual(tea: number): number {
  return Math.pow(1 + tea, 1 / 12) - 1;
}

/** cuota(P, n) = P × i / (1 − (1 + i)^(−n)) */
export function cuotaFrancesa(principal: number, n: number, i: number): number {
  if (n <= 0) throw new Error("El plazo debe ser mayor que 0");
  if (principal <= 0) return 0;
  if (i === 0) return principal / n;
  return (principal * i) / (1 - Math.pow(1 + i, -n));
}

/** Valor presente de una cuota constante durante n meses. */
export function valorPresente(cuota: number, n: number, i: number): number {
  if (n <= 0 || cuota <= 0) return 0;
  if (i === 0) return cuota * n;
  return (cuota * (1 - Math.pow(1 + i, -n))) / i;
}

/**
 * Cuota de un crédito con meses de gracia en los que los intereses se capitalizan:
 * P_efectivo = P × (1 + i)^gracia, amortizado en (plazo − gracia) meses.
 */
export function cuotaConGracia(principal: number, plazo: number, gracia: number, i: number): number {
  const pEfectivo = principal * Math.pow(1 + i, gracia);
  return cuotaFrancesa(pEfectivo, plazo - gracia, i);
}

/** Monto máximo que se puede prestar para que la cuota (tras la gracia) no supere `cuotaObjetivo`. */
export function montoMaximo(cuotaObjetivo: number, plazo: number, gracia: number, i: number): number {
  return valorPresente(cuotaObjetivo, plazo - gracia, i) / Math.pow(1 + i, gracia);
}

export function redondearAbajo100(x: number): number {
  return Math.max(0, Math.floor(x / 100) * 100);
}
