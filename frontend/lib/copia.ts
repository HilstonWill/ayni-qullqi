// Copia de los datos del empresario en un archivo propio («sus datos son suyos»).
// Se arma y se lee en el navegador: nunca se envía a un servidor.
import type { MypeDatos } from "@/store/mype";

export const FORMATO_COPIA = "qullqi-masi/datos-mype";
export const VERSION_COPIA = 1;

const CLAVES: Array<keyof MypeDatos> = [
  "perfil",
  "entrada",
  "riesgo",
  "riesgosSensibles",
  "incluirSensiblesEnPdf",
  "ajustes",
  "ventas",
  "gastos",
  "balance",
  "formalizacionHecha",
];

export function armarCopia(d: MypeDatos, fecha = new Date()): string {
  const datos = Object.fromEntries(CLAVES.map((k) => [k, d[k]]));
  return JSON.stringify({ formato: FORMATO_COPIA, version: VERSION_COPIA, creado: fecha.toISOString().slice(0, 10), datos }, null, 2);
}

const esObjeto = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** Lee una copia. Devuelve solo las claves conocidas; rechaza archivos de otro formato. */
export function leerCopia(texto: string): { ok: true; datos: Partial<MypeDatos> } | { ok: false; error: string } {
  let j: unknown;
  try {
    j = JSON.parse(texto);
  } catch {
    return { ok: false, error: "El archivo no es una copia válida." };
  }
  if (!esObjeto(j) || j.formato !== FORMATO_COPIA || !esObjeto(j.datos)) return { ok: false, error: "Este archivo no es una copia de sus datos." };
  if (typeof j.version !== "number" || j.version > VERSION_COPIA) return { ok: false, error: "La copia es de una versión más nueva." };
  const d = j.datos;
  const salida: Partial<MypeDatos> = {};
  if (esObjeto(d.perfil)) salida.perfil = d.perfil as unknown as MypeDatos["perfil"];
  if (esObjeto(d.entrada)) salida.entrada = d.entrada as unknown as MypeDatos["entrada"];
  if (typeof d.riesgo === "string") salida.riesgo = d.riesgo as MypeDatos["riesgo"];
  if (Array.isArray(d.riesgosSensibles)) salida.riesgosSensibles = d.riesgosSensibles as MypeDatos["riesgosSensibles"];
  if (typeof d.incluirSensiblesEnPdf === "boolean") salida.incluirSensiblesEnPdf = d.incluirSensiblesEnPdf;
  if (esObjeto(d.ajustes)) salida.ajustes = d.ajustes as MypeDatos["ajustes"];
  if (Array.isArray(d.ventas)) salida.ventas = d.ventas as MypeDatos["ventas"];
  if (Array.isArray(d.gastos)) salida.gastos = d.gastos as MypeDatos["gastos"];
  if (esObjeto(d.balance)) salida.balance = d.balance as unknown as MypeDatos["balance"];
  if (Array.isArray(d.formalizacionHecha)) salida.formalizacionHecha = d.formalizacionHecha.filter((x): x is string => typeof x === "string");
  return { ok: true, datos: salida };
}
