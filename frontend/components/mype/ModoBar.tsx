"use client";
import { Eye, Lock, PlayCircle, RotateCcw } from "lucide-react";
import { useState } from "react";
import { toast } from "@/components/ui/toast";
import { cn } from "@/lib/utils";
import { EJEMPLOS, type EjemploId, useMypeDemo, useMypePrivado } from "@/store/mype";
import { useModo } from "@/store/useModo";

const IDS = Object.keys(EJEMPLOS) as EjemploId[];

/**
 * «Está viendo»: una sola elección de qué datos se muestran — un ejemplo real o los datos propios.
 * Va en una franja aparte del menú para que no se confunda con las secciones.
 */
export function ModoBar() {
  const modo = useModo((s) => s.modo);
  const setModo = useModo((s) => s.setModo);
  const persistir = useMypePrivado((s) => s.persistirLocal);
  const setPersistir = useMypePrivado((s) => s.setPersistirLocal);
  const [confirmar, setConfirmar] = useState(false);
  const nombreDemo = useMypeDemo((s) => s.perfil.nombreComercial);
  const actual = IDS.find((k) => EJEMPLOS[k].datos.perfil.nombreComercial === nombreDemo);

  const verEjemplo = (k: EjemploId) => {
    if (actual !== k) useMypeDemo.getState().cargarEjemplo(EJEMPLOS[k].datos);
    setModo("demo");
    toast(`Está viendo el ejemplo: ${EJEMPLOS[k].titulo}`);
  };
  const verMios = () => {
    setModo("privado");
    toast("Está viendo sus datos");
  };
  const borrar = () => {
    if (modo === "privado") useMypePrivado.getState().borrarTodo();
    else useMypeDemo.getState().cargarEjemplo(EJEMPLOS[actual ?? "telares"].datos);
    setConfirmar(false);
    toast(modo === "privado" ? "Sus datos fueron borrados" : "Ejemplo restaurado");
  };

  const opcion = (on: boolean, onClick: () => void, icono: React.ReactNode, texto: React.ReactNode, key: string) => (
    <button
      key={key}
      onClick={onClick}
      aria-pressed={on}
      className={cn(
        "inline-flex min-h-10 items-center gap-1.5 rounded-full border-2 px-3.5 text-[14px] font-semibold transition",
        on ? "border-terracota bg-terracota text-white shadow-panel" : "border-linea bg-white text-tinta-suave hover:border-terracota/50",
      )}
    >
      {icono}
      {texto}
    </button>
  );

  return (
    <div className="rounded-2xl border border-dashed border-terracota/40 bg-[#F0FDFA] px-3 py-2.5 text-sm print:hidden" data-guia="modo">
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-[13px] font-bold uppercase tracking-wide text-terracota">
          <Eye className="h-4 w-4" /> Está viendo:
        </span>
        {IDS.map((k) =>
          opcion(
            modo === "demo" && actual === k,
            () => verEjemplo(k),
            <PlayCircle className="h-4 w-4" />,
            <>
              <span className="hidden sm:inline">Ejemplo:</span> {EJEMPLOS[k].titulo}
            </>,
            k,
          ),
        )}
        {opcion(modo === "privado", verMios, <Lock className="h-4 w-4" />, "Mis datos", "privado")}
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
            <button className="inline-flex items-center gap-1 text-tinta-suave underline hover:text-tinta" onClick={() => setConfirmar(true)}>
              <RotateCcw className="h-3.5 w-3.5" /> {modo === "privado" ? "Borrar mis datos" : "Reiniciar"}
            </button>
          )}
        </span>
      </div>
      <p className="mt-1 text-xs text-tinta-suave">
        {modo === "demo" && actual ? (
          EJEMPLOS[actual].nota
        ) : (
          <>
            Sus datos no salen de este equipo.{" "}
            <label className="ml-1 inline-flex items-center gap-1.5">
              <input type="checkbox" className="h-4 w-4 accent-andino" checked={persistir} onChange={(e) => setPersistir(e.target.checked)} />
              Recordar en este equipo
            </label>
          </>
        )}
      </p>
    </div>
  );
}
