"use client";
import { PERIODOS, type Periodo } from "@ayni/financial-engine";
import { PERIODO_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useDemo } from "@/store/useDemo";

/** Período de la alerta ficticia (afecta gracia demo, Caja y Estado). */
export function PeriodoSelector() {
  const periodo = useDemo((s) => s.periodo);
  const setPeriodo = useDemo((s) => s.setPeriodo);
  return (
    <div className="inline-flex rounded-lg border border-linea bg-white p-0.5 text-sm font-semibold" role="group" aria-label="Período de la alerta">
      {PERIODOS.map((p: Periodo) => (
        <button
          key={p}
          onClick={() => setPeriodo(p)}
          aria-pressed={periodo === p}
          className={cn("min-h-9 rounded-md px-3", periodo === p ? "bg-andino text-white" : "text-tinta-suave hover:bg-andino-wash")}
        >
          {PERIODO_LABEL[p].replace(" 20", " ’")}
        </button>
      ))}
    </div>
  );
}

export function OrigenBadge({ origen }: { origen: "remoto" | "local" }) {
  return (
    <span
      title={origen === "remoto" ? "Datos de la API (sesión demo en Render)" : "Calculado en este navegador con el motor compartido"}
      className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold", origen === "remoto" ? "bg-andino-light text-andino-dark" : "bg-arena-dark text-tinta-suave")}
    >
      <span className={cn("h-2 w-2 rounded-full", origen === "remoto" ? "bg-semaforo-verde" : "bg-tinta-tenue")} />
      {origen === "remoto" ? "Estado remoto (API)" : "Estado local"}
    </span>
  );
}
