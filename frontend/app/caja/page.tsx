"use client";
import { CajaDashboard } from "@/components/caja/CajaDashboard";
import { SelectorMes } from "@/components/estado/EstadoDashboard";
import { PageHeader } from "@/components/PageHeader";

export default function CajaPage() {
  return (
    <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
      <PageHeader
        vista="caja"
        contexto="Vista del asesor de la Caja"
        titulo="Cartera frente a la sequía"
        descripcion="Cada cliente ficticio evaluado con la prueba de estrés El Niño. Las preaprobaciones son simuladas."
        acciones={
          <span data-guia="mes">
            <SelectorMes />
          </span>
        }
      />
      <CajaDashboard />
    </main>
  );
}
