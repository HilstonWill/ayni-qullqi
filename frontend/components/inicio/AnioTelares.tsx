"use client";
import { Reproductor } from "@/components/Reproductor";
import { entradaPlanes, GOLPE_EL_NINO } from "@/lib/calendario";
import { EJEMPLOS } from "@/store/mype";

/** Reproducción del año del taller de telares (caso real, anonimizado) para la portada. */
export function AnioTelares() {
  const d = EJEMPLOS.telares.datos;
  const entrada = entradaPlanes(d.perfil, d.entrada, GOLPE_EL_NINO, null)!;
  return <Reproductor entrada={entrada} oscuro titulo="Taller de telares · préstamo de S/ 10,000 · si llega El Niño" />;
}
