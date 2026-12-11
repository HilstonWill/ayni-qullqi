"use client";
import { CajaView } from "@/components/caja/CajaView";
import { PageHeader } from "@/components/PageHeader";
import { PeriodoSelector } from "@/components/PeriodoSelector";

export default function CajaPage() {
  return (
    <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
      <PageHeader
        vista="caja"
        contexto="Vista de la entidad financiera (simulada)"
        titulo="Cartera ficticia frente al riesgo"
        descripcion="36 negocios ficticios evaluados con el mismo motor. La preaprobación se bloquea si el escenario severo es deficitario o faltan datos. Todo es simulado."
        acciones={
          <span data-guia="mes">
            <PeriodoSelector />
          </span>
        }
      />
      <CajaView />
    </main>
  );
}
