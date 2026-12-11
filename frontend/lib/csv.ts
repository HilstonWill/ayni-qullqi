/** CSV con BOM (Excel en español), separador coma y comillas escapadas. Evita inyección de fórmulas. */
export function aCsv(filas: Array<Record<string, unknown>>, columnas?: string[]): string {
  const cols = columnas ?? Object.keys(filas[0] ?? {});
  const celda = (v: unknown) => {
    let s = v === null || v === undefined ? "" : String(v);
    if (/^[=+\-@]/.test(s) && Number.isNaN(Number(s))) s = `'${s}`;
    return /[",\n;]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  return "﻿" + [cols.join(","), ...filas.map((f) => cols.map((c) => celda(f[c])).join(","))].join("\n");
}
