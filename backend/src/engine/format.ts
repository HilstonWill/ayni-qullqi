/** Formato de moneda de la demo: "S/ 2,000" (sin decimales). */
export function soles(n: number, decimales = 0): string {
  const v = Number.isFinite(n) ? n : 0;
  const signo = v < 0 ? "−" : "";
  return `${signo}S/ ${Math.abs(v).toLocaleString("en-US", { minimumFractionDigits: decimales, maximumFractionDigits: decimales })}`;
}

export function pct(x: number): string {
  return `${Math.round(x * 100)} %`;
}

export function meses(m: number | "∞"): string {
  if (m === "∞") return "sin límite";
  if (m < 1) return "menos de 1 mes";
  const r = Math.floor(m * 10) / 10;
  return `${r.toLocaleString("es-PE")} ${r === 1 ? "mes" : "meses"}`;
}

export function textoGracia(g: number): string {
  if (g <= 0) return "sin meses de gracia";
  return `con ${g} ${g === 1 ? "mes" : "meses"} de gracia`;
}
