// Reglas de alerta por distrito. En producción, el nivel se calcula con los avisos de
// SENAMHI, el comunicado ENFEN y las declaratorias de emergencia; en la demo viene de data/alerts.json.
import type { Nivel } from "@/lib/engine/types";
import type { Mes } from "@/lib/labels";

export interface Alerta {
  ubigeo: string;
  distrito: string;
  provincia: string;
  nivel_nov: Nivel;
  nivel_dic: Nivel;
  nivel_ene: Nivel;
  fuente: string;
}

export function nivelDistrito(alertas: Alerta[], ubigeo: string, mes: Mes): Nivel {
  const a = alertas.find((x) => x.ubigeo === ubigeo);
  return a ? a[`nivel_${mes}`] : "verde";
}

/**
 * Regla (referencial) para combinar fuentes en producción:
 *  rojo  = declaratoria de emergencia vigente o aviso SENAMHI de nivel 4, o riesgo CENEPRED "muy alto" con ENFEN en alerta;
 *  ámbar = ENFEN en alerta o vigilancia + riesgo CENEPRED "alto";
 *  verde = sin aviso vigente.
 */
export function combinarFuentes(f: {
  emergenciaDeclarada: boolean;
  avisoSenamhi: 0 | 1 | 2 | 3 | 4;
  enfen: "no_activo" | "vigilancia" | "alerta";
  riesgoCenepred: "bajo" | "medio" | "alto" | "muy_alto";
}): Nivel {
  if (f.emergenciaDeclarada || f.avisoSenamhi >= 4) return "rojo";
  if (f.enfen === "alerta" && f.riesgoCenepred === "muy_alto") return "rojo";
  if (f.enfen !== "no_activo" && (f.riesgoCenepred === "alto" || f.riesgoCenepred === "muy_alto")) return "ambar";
  if (f.avisoSenamhi >= 3) return "ambar";
  return "verde";
}

export function contarNiveles(alertas: Alerta[], mes: Mes): Record<Nivel, number> {
  const c: Record<Nivel, number> = { verde: 0, ambar: 0, rojo: 0 };
  for (const a of alertas) c[a[`nivel_${mes}`]]++;
  return c;
}
