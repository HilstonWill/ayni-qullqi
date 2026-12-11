import type { Decision, EscenarioId, Nivel, Periodo, Riesgo, Sector } from "@ayni/financial-engine";

export const SECTOR_LABEL: Record<Sector, string> = {
  alpaca_fibra: "Alpaca y fibra",
  agricola: "Agrícola (cacao, café, cítricos, frutales)",
  ganaderia: "Ganadería",
  agroindustria: "Agroindustria (lácteos, cacao, chocolate)",
  textil: "Textil",
  comercio: "Comercio (bodega, tienda)",
  manufactura: "Manufactura",
  turismo: "Turismo y hospedaje",
  gastronomia: "Gastronomía (restaurante)",
  servicios: "Servicios",
  transporte: "Transporte",
  artesania: "Artesanía",
  otros: "Otros",
};

export const RIESGO_LABEL: Record<Riesgo, string> = {
  el_nino: "Fenómeno El Niño",
  sequia: "Sequía",
  inundacion: "Inundación",
  helada: "Helada",
  deslizamiento: "Deslizamiento / huaico",
  extorsion: "Extorsión",
  robo: "Robo",
  caida_ventas: "Caída de ventas",
  incremento_costos: "Incremento de costos",
  sobreendeudamiento: "Sobreendeudamiento",
  perdida_inventario: "Pérdida de inventario",
  cierre_temporal: "Cierre temporal",
  crisis_economica: "Crisis económica",
  alza_combustible: "Subida del combustible",
  falta_proveedor: "Falta de proveedor o materia prima",
  caida_turismo: "Baja del turismo",
  problema_familiar: "Problema familiar o de salud",
};

export const ESCENARIO_LABEL: Record<EscenarioId, string> = { normal: "Normal", moderado: "Moderado", severo: "Severo" };

export const NIVEL_LABEL: Record<Nivel, string> = { verde: "Verde", ambar: "Ámbar", rojo: "Rojo" };
export const NIVEL_RIESGO: Record<Nivel, string> = { verde: "bajo", ambar: "alto", rojo: "muy alto" };
export const NIVEL_COLOR: Record<Nivel, string> = { verde: "#15803D", ambar: "#E39B0B", rojo: "#B42318" };
export const ESCENARIO_COLOR: Record<EscenarioId, string> = { normal: NIVEL_COLOR.verde, moderado: NIVEL_COLOR.ambar, severo: NIVEL_COLOR.rojo };

export const DECISION_LABEL: Record<Decision, string> = {
  credito_sugerido: "Crédito pagable (simulado)",
  evaluacion_adicional: "Requiere evaluación adicional",
  fortalecimiento: "Fortalecer antes de endeudarse",
  no_recomendado: "Crédito no recomendado",
  datos_insuficientes: "Datos insuficientes",
};

export const PERIODO_LABEL: Record<Periodo, string> = {
  "2026-11": "Noviembre 2026",
  "2026-12": "Diciembre 2026",
  "2027-01": "Enero 2027",
};

export const FORMALIZACION_LABEL = { informal: "Informal", en_proceso: "En proceso", formal: "Formal (con RUC)" } as const;

export const AVISO_DEMO = "Datos de demostración · Orientativo · No es aprobación crediticia ni certificación.";
