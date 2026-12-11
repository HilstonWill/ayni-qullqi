"use client";
import { EstadoView } from "@/components/estado/EstadoView";

/** Mapa de Cusco por distrito para la portada (alerta ficticia de demostración). */
export function MapaPortada() {
  return <EstadoView compacto soloMapa altoMapa={460} />;
}
