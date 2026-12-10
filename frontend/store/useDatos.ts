"use client";
// Datos de referencia (no persistidos): alertas, cartera ficticia, compradores, fuentes y supuestos base.
// Arrancan con los JSON locales (funciona sin internet) y se reemplazan con la API de Render si responde.
import { create } from "zustand";
import alertsLocal from "@/data/alerts.json";
import supuestosLocal from "@/data/assumptions.json";
import buyersLocal from "@/data/buyers.json";
import portfolioLocal from "@/data/portfolio.json";
import sourcesLocal from "@/data/sources.json";
import type { Alerta } from "@/lib/alerts/rules";
import type { EntradaMype, Sector, Supuestos } from "@/lib/engine/types";

export interface Cliente extends EntradaMype {
  id: string;
  nombre: string;
  ubigeo: string;
  distrito: string;
  provincia: string;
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
}

export interface Fuente {
  id: string;
  nombre: string;
  uso: string;
  url: string;
  fecha: string;
}

export type OrigenDatos = "local" | "api" | "cargando";

interface DatosState {
  alertas: Alerta[];
  cartera: Cliente[];
  compradores: Comprador[];
  fuentes: Fuente[];
  supuestosBase: Supuestos;
  origen: OrigenDatos;
  setDatos: (d: Partial<Omit<DatosState, "setDatos">>) => void;
}

export const useDatos = create<DatosState>((set) => ({
  alertas: alertsLocal as Alerta[],
  cartera: portfolioLocal as Cliente[],
  compradores: buyersLocal as Comprador[],
  fuentes: sourcesLocal as Fuente[],
  supuestosBase: supuestosLocal as Supuestos,
  origen: "local",
  setDatos: (d) => set(d),
}));
