"use client";
import { EstadoDashboard } from "@/components/estado/EstadoDashboard";

export default function EstadoPage() {
  return (
    <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6">
      <div className="mb-4">
        <h1 className="font-display text-3xl font-bold">Tablero del Estado · Produce / GORE Cusco</h1>
        <p className="text-stone-600">
          Distritos de Cusco coloreados por nivel de alerta. Pase el cursor por un distrito para ver las MYPE en riesgo y las protegidas.
        </p>
      </div>
      <EstadoDashboard />
    </main>
  );
}
