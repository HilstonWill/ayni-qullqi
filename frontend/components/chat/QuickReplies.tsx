"use client";
import { cn } from "@/lib/utils";

export interface Opcion {
  id: string;
  label: string;
  disabled?: boolean;
  primaria?: boolean;
}

export function QuickReplies({ opciones, onElegir }: { opciones: Opcion[]; onElegir: (id: string) => void }) {
  return (
    <div className="mb-2 flex animate-aparecer flex-col gap-1.5 px-1">
      {opciones.map((o) => (
        <button
          key={o.id}
          disabled={o.disabled}
          onClick={() => onElegir(o.id)}
          className={cn(
            "min-h-11 rounded-lg border bg-white px-3 py-2 text-[15px] font-semibold text-[#008069] shadow-panel transition hover:bg-green-50 disabled:opacity-40",
            o.primaria && "border-[#008069]",
          )}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
}
