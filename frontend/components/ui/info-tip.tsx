"use client";
import { Info } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

/** Ícono ⓘ con el supuesto y la fuente de una cifra (sección 11 de la especificación). */
export function InfoTip({ supuesto, fuente, className }: { supuesto: string; fuente?: string; className?: string }) {
  const [abierto, setAbierto] = useState(false);
  return (
    <span className={cn("relative inline-flex align-middle", className)}>
      <button
        type="button"
        aria-label="Ver supuesto y fuente"
        onClick={(e) => {
          e.stopPropagation();
          setAbierto((v) => !v);
        }}
        onMouseEnter={() => setAbierto(true)}
        onMouseLeave={() => setAbierto(false)}
        className="rounded-full text-stone-400 hover:text-stone-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-andino"
      >
        <Info className="h-3.5 w-3.5" />
      </button>
      {abierto && (
        <span className="absolute bottom-full left-1/2 z-50 mb-2 w-60 -translate-x-1/2 rounded-lg bg-stone-900 p-2.5 text-left text-xs font-normal leading-snug text-white shadow-lg">
          <span className="block">{supuesto}</span>
          {fuente && <span className="mt-1 block text-stone-300">Fuente: {fuente}</span>}
        </span>
      )}
    </span>
  );
}
