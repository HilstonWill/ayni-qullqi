"use client";
import { CajaDashboard } from "@/components/caja/CajaDashboard";
import { SelectorMes } from "@/components/estado/EstadoDashboard";

export default function CajaPage() {
  return (
    <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6">
      <div className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-3xl font-bold">Tablero del asesor · Caja</h1>
          <p className="text-stone-600">Cartera ficticia evaluada con la prueba de estrés El Niño. Las preaprobaciones son simuladas.</p>
        </div>
        <SelectorMes />
      </div>
      <CajaDashboard />
    </main>
  );
}
