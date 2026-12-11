"use client";
import { Lock, PlayCircle, Trash2 } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { useMypeDemo, useMypePrivado } from "@/store/mype";
import { useModo } from "@/store/useModo";

/** Selector de modo demo / privado, consentimiento de guardado local y borrado de datos. */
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
    toast(modo === "privado" ? "Datos de la MYPE borrados" : "MYPE de ejemplo restaurada", "Se eliminaron de este dispositivo.");
  };

  return (
    <div className="flex flex-wrap items-center gap-2 rounded-xl border border-linea bg-white p-2 text-sm shadow-panel print:hidden" data-guia="modo">
      <div className="inline-flex rounded-lg bg-arena p-0.5" role="group" aria-label="Modo de uso">
        {(
          [
            ["demo", "Modo demo", PlayCircle],
            ["privado", "Mis datos (privado)", Lock],
          ] as const
        ).map(([m, label, Icono]) => (
          <button
            key={m}
            onClick={() => setModo(m)}
            aria-pressed={modo === m}
            className={cn("inline-flex min-h-9 items-center gap-1.5 rounded-md px-3 font-semibold", modo === m ? "bg-white text-tinta shadow-panel" : "text-tinta-suave")}
          >
            <Icono className="h-4 w-4" />
            {label}
          </button>
        ))}
      </div>
      <span className="flex-1 text-xs text-tinta-suave">
        {modo === "demo"
          ? "MYPE ficticia de ejemplo. Puede cambiar los números libremente."
          : persistir
            ? "Sus datos se guardan solo en este dispositivo (consentimiento dado). Nunca se envían a la API."
            : "Sus datos viven solo en memoria: se borran al cerrar la pestaña. Nunca se envían a la API."}
      </span>
      {modo === "privado" && (
        <label className="inline-flex items-center gap-1.5 text-xs font-medium">
          <input type="checkbox" className="h-4 w-4 accent-andino" checked={persistir} onChange={(e) => setPersistir(e.target.checked)} />
          Guardar en este dispositivo
        </label>
      )}
      {confirmar ? (
        <span className="inline-flex items-center gap-1">
          <Button size="sm" variant="destructive" onClick={borrar}>
            Confirmar borrado
          </Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirmar(false)}>
            Cancelar
          </Button>
        </span>
      ) : (
        <Button size="sm" variant="outline" onClick={() => setConfirmar(true)}>
          <Trash2 /> {modo === "privado" ? "Borrar mis datos" : "Restaurar ejemplo"}
        </Button>
      )}
    </div>
  );
}
