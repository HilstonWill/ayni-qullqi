"use client";
import type { Idioma } from "@/lib/chat/script";
import { cn } from "@/lib/utils";
import { useAyni } from "@/store/useAyni";

export function SelectorIdioma() {
  const idioma = useAyni((s) => s.idioma);
  const setIdioma = useAyni((s) => s.setIdioma);
  return (
    <div className="inline-flex rounded-full border border-stone-300 bg-white p-0.5 text-sm font-semibold" role="group" aria-label="Idioma">
      {(["es", "qu"] as Idioma[]).map((i) => (
        <button
          key={i}
          onClick={() => setIdioma(i)}
          aria-pressed={idioma === i}
          className={cn("rounded-full px-4 py-1.5", idioma === i ? "bg-wa-header text-white" : "text-stone-600")}
        >
          {i === "es" ? "Español" : "Runasimi"}
        </button>
      ))}
    </div>
  );
}
