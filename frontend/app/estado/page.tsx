"use client";
import { EstadoView } from "@/components/estado/EstadoView";
import { PageHeader } from "@/components/PageHeader";
import { PeriodoSelector } from "@/components/PeriodoSelector";

export default function EstadoPage() {
  return (
    <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
      <PageHeader
        vista="estado"
        contexto="Vista del Estado (simulada)"
        titulo="Riesgo y respaldo por distrito"
        descripcion="Mapa real de distritos de Cusco con capas ficticias: alerta climática, vulnerabilidad financiera, brecha y cobertura. Los indicadores se derivan de la misma cartera ficticia de la Caja."
        acciones={
          <span data-guia="mes">
            <PeriodoSelector />
          </span>
        }
      />
      <EstadoView />
    </main>
  );
}
