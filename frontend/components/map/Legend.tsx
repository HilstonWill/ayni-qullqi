import type { Nivel } from "@/lib/engine/types";
import { NIVEL_COLOR } from "@/lib/labels";

const TEXTO: Record<Nivel, string> = {
  verde: "Sin alerta",
  ambar: "Riesgo alto (alerta)",
  rojo: "Riesgo muy alto / emergencia",
};

export function Legend({ conteo }: { conteo?: Record<Nivel, number> }) {
  return (
    <div className="flex flex-wrap gap-3 text-sm">
      {(["rojo", "ambar", "verde"] as Nivel[]).map((n) => (
        <span key={n} className="inline-flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-sm" style={{ background: NIVEL_COLOR[n] }} />
          {TEXTO[n]}
          {conteo && <b className="tabular-nums">({conteo[n]})</b>}
        </span>
      ))}
    </div>
  );
}
