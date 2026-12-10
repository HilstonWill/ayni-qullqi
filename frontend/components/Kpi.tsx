"use client";
import { Numero, Soles } from "@/components/Nivel";
import { InfoTip } from "@/components/ui/info-tip";
import { cn } from "@/lib/utils";

/** Indicador: etiqueta, cifra grande y una línea de contexto. La cifra lleva el color solo si es un estado. */
export function Kpi({
  label,
  valor,
  tipo = "numero",
  sufijo,
  tip,
  icono,
  tono = "neutro",
  pie,
  progreso,
}: {
  label: string;
  valor: number;
  tipo?: "numero" | "soles";
  sufijo?: string;
  tip?: string;
  icono?: React.ReactNode;
  tono?: "neutro" | "rojo" | "verde" | "acento";
  pie?: React.ReactNode;
  progreso?: number; // 0–1: barra fina bajo la cifra
}) {
  const color = { neutro: "bg-andino", rojo: "bg-semaforo-rojo", verde: "bg-semaforo-verde", acento: "bg-terracota" }[tono];
  return (
    <div className="relative overflow-hidden rounded-2xl border border-linea bg-white p-4 shadow-panel sm:p-5">
      <div className="flex items-center gap-2 text-sm font-medium text-tinta-suave">
        <span className={cn("flex h-7 w-7 items-center justify-center rounded-lg text-white [&_svg]:h-4 [&_svg]:w-4", color)}>{icono}</span>
        <span className="flex-1 leading-tight">{label}</span>
        {tip && <InfoTip supuesto={tip} />}
      </div>
      <div className="mt-3 font-display text-[clamp(1.6rem,3vw,2.1rem)] font-bold leading-none text-tinta">
        {tipo === "soles" ? <Soles valor={valor} /> : <Numero valor={valor} sufijo={sufijo} />}
      </div>
      {progreso !== undefined && (
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-linea">
          <div className={cn("h-full rounded-full transition-all duration-700", color)} style={{ width: `${Math.min(100, Math.max(0, progreso * 100))}%` }} />
        </div>
      )}
      {pie && <div className="mt-2 text-xs text-tinta-tenue">{pie}</div>}
    </div>
  );
}
