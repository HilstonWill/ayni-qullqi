"use client";
import { EstadoDashboard } from "@/components/estado/EstadoDashboard";
import { PageHeader } from "@/components/PageHeader";

export default function EstadoPage() {
  return (
    <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
      <PageHeader
        vista="estado"
        contexto="Vista del Estado · Produce y GORE Cusco"
        titulo="Cobertura de las MYPE por distrito"
        descripcion="El avance de la sequía en Cusco y cuántas MYPE en riesgo ya tienen respaldo. Haga clic en un distrito para ver su ficha."
      />
      <EstadoDashboard />
    </main>
  );
}
