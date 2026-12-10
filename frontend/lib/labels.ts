import type { EscenarioId, Nivel, Recomendacion, Sector } from "@/lib/engine/types";

export type Mes = "nov" | "dic" | "ene";
export const MESES: Mes[] = ["nov", "dic", "ene"];

export const MES_LABEL: Record<Mes, string> = {
  nov: "Noviembre 2026",
  dic: "Diciembre 2026",
  ene: "Enero 2027",
};

export const SECTOR_LABEL: Record<Sector, string> = {
  alpaca_fibra: "Alpaca y fibra",
  agricola: "Agrícola",
  agroindustria: "Agroindustria (lácteos, quesos)",
  textil: "Textil y artesanía",
  servicios: "Servicios y turismo",
};

export const SECTORES_AGRO: Sector[] = ["alpaca_fibra", "agricola", "agroindustria"];

export const ESCENARIO_LABEL: Record<EscenarioId, string> = {
  normal: "Año normal",
  moderada: "Sequía moderada",
  fuerte: "Sequía fuerte",
};

export const NIVEL_LABEL: Record<Nivel, string> = { verde: "Verde", ambar: "Ámbar", rojo: "Rojo" };
export const NIVEL_RIESGO: Record<Nivel, string> = { verde: "bajo", ambar: "alto", rojo: "muy alto" };

export const NIVEL_COLOR: Record<Nivel, string> = { verde: "#15803D", ambar: "#E39B0B", rojo: "#B42318" };

export const TIPO_LABEL: Record<Recomendacion["tipo"], string> = {
  credito: "Crédito de emergencia",
  venta_anticipada: "Venta anticipada",
  reprogramacion: "Reprogramación",
};

/** Monto que la Caja puede preaprobar: el crédito (verde) o el crédito puente (ámbar). */
export function montoSugerido(r: Recomendacion): number {
  if (r.tipo === "credito") return r.monto;
  return r.creditoAlternativo?.monto ?? 0;
}
