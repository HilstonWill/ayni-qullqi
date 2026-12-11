"use client";
import { Lock, PlayCircle } from "lucide-react";
import { useState } from "react";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { useMypeDemo, useMypePrivado } from "@/store/mype";
import { useModo } from "@/store/useModo";

/** Selector discreto: negocio de ejemplo o mis datos (privados). */
export function ModoBar() {
  const modo = useModo((s) => s.modo);
  const setModo = useModo((s) => s.setModo);
  const persistir = useMypePrivado((s) => s.persistirLocal);
  const setPersistir = useMypePrivado((s) => s.setPersistirLocal);
  const [confirmar, setConfirmar] = useState(false);

  const borrar = () => {
    if (modo === "privado") useMypePrivado.getState().borrarTodo();
    else useMypeDemo.getState().borrarTodo();
    setConfirmar(false);
    toast(modo === "privado" ? "Sus datos fueron borrados" : "Ejemplo restaurado");
  };

  return (
    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sm print:hidden" data-guia="modo">
      <div className="inline-flex rounded-lg bg-arena p-0.5" role="group" aria-label="Qué datos ver">
        {(
          [
            ["demo", "Negocio de ejemplo", PlayCircle],
            ["privado", "Mi negocio", Lock],
          ] as const
        ).map(([m, label, I]) => (
          <button
            key={m}
            onClick={() => setModo(m)}
            aria-pressed={modo === m}
            className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 font-semibold", modo === m ? "bg-white text-tinta shadow-panel" : "text-tinta-suave")}
          >
            <I className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>
      <span className="text-xs text-tinta-tenue">
        {modo === "demo" ? "Datos inventados para probar." : "Sus datos no salen de este equipo."}
      </span>
      {modo === "privado" && (
        <label className="inline-flex items-center gap-1.5 text-xs">
          <input type="checkbox" className="h-4 w-4 accent-andino" checked={persistir} onChange={(e) => setPersistir(e.target.checked)} />
          Recordar en este equipo
        </label>
      )}
      <span className="ml-auto text-xs">
        {confirmar ? (
          <>
            <button className="font-semibold text-semaforo-rojo underline" onClick={borrar}>
              Sí, {modo === "privado" ? "borrar todo" : "restaurar"}
            </button>{" "}
            ·{" "}
            <button className="underline" onClick={() => setConfirmar(false)}>
              Cancelar
            </button>
          </>
        ) : (
          <button className="text-tinta-suave underline hover:text-tinta" onClick={() => setConfirmar(true)}>
            {modo === "privado" ? "Borrar mis datos" : "Restaurar ejemplo"}
          </button>
        )}
      </span>
    </div>
  );
}
