"use client";
import { Numero, Soles } from "@/components/Nivel";
import { InfoTip } from "@/components/ui/info-tip";
import { cn } from "@/lib/utils";

export function Kpi({
  label,
  valor,
  tipo = "numero",
  sufijo,
  tip,
  icono,
  tono = "neutro",
}: {
  label: string;
  valor: number;
  tipo?: "numero" | "soles";
  sufijo?: string;
  tip?: string;
  icono?: React.ReactNode;
  tono?: "neutro" | "rojo" | "verde" | "acento";
}) {
  return (
    <div
      className={cn(
        "rounded-xl border bg-white p-4 shadow-sm",
        tono === "rojo" && "border-red-200",
        tono === "verde" && "border-green-200",
        tono === "acento" && "border-terracota/40",
      )}
    >
      <div className="flex items-center gap-1.5 text-sm text-stone-600 [&_svg]:h-4 [&_svg]:w-4">
        {icono}
        {label}
        {tip && <InfoTip supuesto={tip} />}
      </div>
      <div
        className={cn(
          "mt-1 font-display text-2xl font-extrabold tabular-nums sm:text-3xl",
          tono === "rojo" && "text-semaforo-rojo",
          tono === "verde" && "text-semaforo-verde",
          tono === "acento" && "text-terracota",
        )}
      >
        {tipo === "soles" ? <Soles valor={valor} /> : <Numero valor={valor} sufijo={sufijo} />}
      </div>
    </div>
  );
}
