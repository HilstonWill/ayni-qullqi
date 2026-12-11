"use client";
import type { Idioma } from "@/lib/chat/script";
import { cn } from "@/lib/utils";
import { useMype } from "@/store/mype";

export function SelectorIdioma() {
  const idioma = useMype((s) => s.idioma);
  const setIdioma = useMype((s) => s.setIdioma);
  return (
    <div className="inline-flex rounded-full border border-linea bg-white p-0.5 text-sm font-semibold" role="group" aria-label="Idioma">
      {(["es", "qu"] as Idioma[]).map((i) => (
        <button
          key={i}
          onClick={() => setIdioma(i)}
          aria-pressed={idioma === i}
          className={cn("rounded-full px-4 py-1.5", idioma === i ? "bg-wa-header text-white" : "text-tinta-suave")}
        >
          {i === "es" ? "Español" : "Runasimi (traducción pendiente)"}
        </button>
      ))}
    </div>
  );
}
