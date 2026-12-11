// Fixtures ficticios versionados (DEMO). Se exportan desde el paquete para que backend y frontend
// usen exactamente los mismos datos, sin copias.
import alertsJson from "./fixtures/alerts.json";
import assumptionsJson from "./fixtures/assumptions.json";
import buyersJson from "./fixtures/buyers.json";
import financingJson from "./fixtures/financing.json";
import insuranceJson from "./fixtures/insurance.json";
import portfolioJson from "./fixtures/portfolio.json";
import sourcesJson from "./fixtures/sources.json";
import type { EntradaCompleta, Formalizacion, Nivel, Riesgo, Sector, Supuestos } from "./types";

export const PERIODOS = ["2026-11", "2026-12", "2027-01"] as const;
export type Periodo = (typeof PERIODOS)[number];

export interface Alerta {
  ubigeo: string;
  distrito: string;
  provincia: string;
  riesgo: Riesgo;
  niveles: Record<Periodo, Nivel>;
  fuente: string;
  esDemo: true;
}

export interface ClienteFicticio extends EntradaCompleta {
  id: string;
  nombre: string;
  ubigeo: string;
  distrito: string;
  provincia: string;
  ultimoCreditoMonto: number;
  formalizacion: Formalizacion;
  riesgoPrincipal: Riesgo;
  esDemo: true;
}

export interface Comprador {
  id: string;
  nombre: string;
  tipo: string;
  producto: string;
  sectores: Sector[];
  precioReferencia: string;
  contacto: string;
  provincias: string[];
  esDemo: true;
}

export type EstadoVerificacion = "pendiente" | "verificado" | "no_aplica";

export interface OpcionCatalogo {
  id: string;
  nombre: string;
  finalidad: string;
  fuente: string;
  estadoVerificacion: EstadoVerificacion;
  fechaVerificacion: string | null;
}
export interface OpcionFinanciamiento extends OpcionCatalogo {
  requisitosReferenciales: string[];
  advertencias: string[];
}
export interface OpcionSeguro extends OpcionCatalogo {
  riesgos: Riesgo[];
  sectores: Sector[];
  exclusionesComunes: string[];
  preguntasAseguradora: string[];
}
export interface Fuente {
  id: string;
  nombre: string;
  uso: string;
  url: string;
  nota: string;
  estadoVerificacion: EstadoVerificacion;
  fechaVerificacion: string | null;
}

export const SUPUESTOS_BASE = assumptionsJson as Supuestos;
export const ALERTAS = alertsJson as Alerta[];
export const CARTERA = portfolioJson as ClienteFicticio[];
export const COMPRADORES = buyersJson as Comprador[];
export const FINANCIAMIENTO = financingJson as OpcionFinanciamiento[];
export const SEGUROS = insuranceJson as OpcionSeguro[];
export const FUENTES = sourcesJson as Fuente[];

export function nivelAlerta(ubigeo: string, periodo: Periodo, alertas: Alerta[] = ALERTAS): Nivel {
  return alertas.find((a) => a.ubigeo === ubigeo)?.niveles[periodo] ?? "verde";
}
