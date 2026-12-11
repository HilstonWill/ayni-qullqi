// Formato de presentación (es-PE, PEN). Los cálculos no redondean; solo la presentación.

const fmt = (dec: number) =>
  new Intl.NumberFormat("es-PE", { minimumFractionDigits: dec, maximumFractionDigits: dec, useGrouping: true });
const F0 = fmt(0);
const F2 = fmt(2);

/** "S/ 2,000" (o con decimales). Valores no finitos o null → "—". */
export function soles(n: number | null | undefined, decimales: 0 | 2 = 0): string {
  if (n === null || n === undefined || !Number.isFinite(n)) return "—";
  const signo = n < 0 ? "−" : "";
  return `${signo}S/ ${(decimales === 2 ? F2 : F0).format(Math.abs(n))}`;
}

/** Fracción 0–1 → "25 %". */
export function pct(x: number | null | undefined, decimales = 0): string {
  if (x === null || x === undefined || !Number.isFinite(x)) return "—";
  return `${(x * 100).toLocaleString("es-PE", { maximumFractionDigits: decimales })} %`;
}

/** Puntos porcentuales → "12.5 %". */
export function puntos(x: number | null | undefined): string {
  if (x === null || x === undefined || !Number.isFinite(x)) return "—";
  return `${x.toLocaleString("es-PE", { maximumFractionDigits: 1 })} %`;
}

export function textoMeses(m: number | null): string {
  if (m === null) return "no se agota bajo estos supuestos";
  if (m < 1) return "menos de 1 mes";
  const r = Math.floor(m * 10) / 10;
  return `${r.toLocaleString("es-PE")} ${r === 1 ? "mes" : "meses"}`;
}

export function textoGracia(g: number): string {
  if (g <= 0) return "sin meses de gracia";
  return `con ${g} ${g === 1 ? "mes" : "meses"} de gracia`;
}
