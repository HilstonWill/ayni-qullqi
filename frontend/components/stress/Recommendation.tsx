"use client";
import { Banknote, CalendarClock, ShieldCheck, Store } from "lucide-react";
import { NivelBadge, Soles } from "@/components/Nivel";
import { InfoTip } from "@/components/ui/info-tip";
import type { Recomendacion as Rec } from "@/lib/engine/types";
import { TIPO_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";

const FONDO = { verde: "bg-green-50 border-green-200", ambar: "bg-amber-50 border-amber-200", rojo: "bg-red-50 border-red-200" };
const TITULO = {
  verde: "Crédito pagable incluso con sequía fuerte",
  ambar: "Pagable solo con sequía moderada",
  rojo: "No recomendamos un crédito nuevo",
};

export function Recommendation({ rec, grande = false, conSupuestos = true }: { rec: Rec; grande?: boolean; conSupuestos?: boolean }) {
  const credito = rec.tipo === "credito" ? rec : rec.creditoAlternativo;
  return (
    <div className={cn("rounded-xl border p-4", FONDO[rec.nivelGlobal])}>
      <div className="flex flex-wrap items-center gap-2">
        <NivelBadge nivel={rec.nivelGlobal} texto={`Semáforo ${rec.nivelGlobal === "ambar" ? "ámbar" : rec.nivelGlobal}`} />
        <span className="text-xs font-semibold uppercase tracking-wide text-stone-500">{TIPO_LABEL[rec.tipo]}</span>
      </div>
      <h4 className={cn("mt-2 font-display font-bold text-stone-900", grande ? "text-2xl" : "text-lg")}>{TITULO[rec.nivelGlobal]}</h4>
      <p className={cn("mt-1 text-stone-800", grande ? "text-lg" : "text-sm")}>{rec.textoSimple}</p>

      {credito && credito.monto > 0 && (
        <div className="mt-3 grid grid-cols-3 gap-2">
          <Dato icono={<Banknote />} label={rec.tipo === "credito" ? "Monto" : "Crédito puente"} grande={grande}>
            <Soles valor={credito.monto} />
            <InfoTip className="ml-1" supuesto={`Tope: ${Math.round(rec.tope).toLocaleString("en-US")} soles (50 % del último crédito, máx. S/ 10,000). Redondeado a S/ 100.`} />
          </Dato>
          <Dato icono={<CalendarClock />} label="Plazo / gracia" grande={grande}>
            {credito.plazoMeses} m · {credito.graciaMeses} m
          </Dato>
          <Dato icono={<ShieldCheck />} label="Cuota" grande={grande}>
            <Soles valor={credito.cuota} />
            <InfoTip className="ml-1" supuesto="Sistema francés. Durante la gracia los intereses se capitalizan." fuente="TEA DEMO (editable)" />
          </Dato>
        </div>
      )}

      {rec.tipo !== "credito" && (
        <p className="mt-3 flex items-start gap-2 text-sm text-stone-700">
          <Store className="mt-0.5 h-4 w-4 shrink-0 text-terracota" />
          Alternativa responsable: venta anticipada a compradores aliados
          {rec.tipo === "reprogramacion" && " y reprogramación de la cuota actual (DU 015-2026)"}. Así se evita el sobreendeudamiento.
        </p>
      )}

      {conSupuestos && (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer font-medium text-stone-700">Supuestos y fuentes</summary>
          <ul className="mt-2 list-disc space-y-0.5 pl-5 text-stone-600">
            {rec.supuestos.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <ul className="mt-2 list-disc space-y-0.5 pl-5 text-stone-500">
            {rec.fuentes.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

function Dato({ icono, label, children, grande }: { icono: React.ReactNode; label: string; children: React.ReactNode; grande?: boolean }) {
  return (
    <div className="rounded-lg bg-white/80 p-2">
      <div className="flex items-center gap-1 text-xs text-stone-500 [&_svg]:h-3.5 [&_svg]:w-3.5">
        {icono}
        {label}
      </div>
      <div className={cn("flex items-center font-display font-bold text-stone-900", grande ? "text-xl" : "text-base")}>{children}</div>
    </div>
  );
}
