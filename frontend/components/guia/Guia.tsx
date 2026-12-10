"use client";
import { ArrowLeft, ArrowRight, Eye, HelpCircle, Route, X } from "lucide-react";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { GUIAS, type PasoGuia, type VistaId } from "@/lib/guias";
import { cn } from "@/lib/utils";

function buscar(id: string): HTMLElement | null {
  const els = Array.from(document.querySelectorAll<HTMLElement>(`[data-guia="${id}"]`));
  return els.find((e) => e.offsetParent !== null || e.getClientRects().length > 0) ?? null;
}

/** Botón (?) de guía de cada vista: explica cada componente y ofrece un recorrido guiado. */
export function GuiaBoton({ vista, className }: { vista: VistaId; className?: string }) {
  const guia = GUIAS[vista];
  const [abierta, setAbierta] = useState(false);
  const [recorrido, setRecorrido] = useState<PasoGuia[] | null>(null);
  const [inicio, setInicio] = useState(0);
  const [nueva, setNueva] = useState(false);
  const clave = `ayni-guia-vista-${vista}`;

  useEffect(() => {
    try {
      setNueva(!localStorage.getItem(clave));
    } catch {
      /* sin almacenamiento */
    }
  }, [clave]);

  const abrir = () => {
    setAbierta(true);
    setNueva(false);
    try {
      localStorage.setItem(clave, "1");
    } catch {
      /* ignorar */
    }
  };

  const iniciar = (desde = 0) => {
    const visibles = guia.pasos.filter((p) => buscar(p.id));
    if (!visibles.length) return;
    const idx = Math.max(0, visibles.findIndex((p) => p.id === guia.pasos[desde]?.id));
    setAbierta(false);
    setInicio(idx);
    setRecorrido(visibles);
  };

  return (
    <>
      <button
        onClick={abrir}
        aria-label={`Guía de la vista ${guia.titulo}`}
        title="Guía de esta vista"
        className={cn(
          "relative inline-flex h-10 items-center gap-1.5 rounded-full border border-linea bg-white pl-2 pr-3.5 text-sm font-semibold text-tinta shadow-panel transition hover:border-andino hover:text-andino-dark focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-andino",
          className,
        )}
      >
        <span className={cn("flex h-7 w-7 items-center justify-center rounded-full bg-andino text-white", nueva && "animate-latido")}>
          <HelpCircle className="h-4 w-4" />
        </span>
        Guía
      </button>

      <Sheet
        open={abierta}
        onClose={() => setAbierta(false)}
        title={
          <span className="flex items-center gap-2">
            <HelpCircle className="h-5 w-5 text-andino" /> Guía · {guia.titulo}
          </span>
        }
      >
        <div className="space-y-5">
          <div>
            <p className="text-[15px] leading-relaxed text-tinta">{guia.intro}</p>
            <p className="mt-2 text-sm text-tinta-suave">
              <b className="font-semibold text-tinta">Para quién:</b> {guia.paraQuien}
            </p>
          </div>
          <Button size="lg" className="w-full" onClick={() => iniciar(0)}>
            <Route /> Iniciar recorrido guiado
          </Button>
          <ol className="space-y-2">
            {guia.pasos.map((p, i) => (
              <li key={p.id} className="rounded-xl border border-linea bg-white p-3.5">
                <div className="flex items-start gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-andino-light text-xs font-bold text-andino-dark">
                    {i + 1}
                  </span>
                  <div className="flex-1">
                    <div className="font-semibold text-tinta">{p.titulo}</div>
                    <p className="mt-0.5 text-sm leading-relaxed text-tinta-suave">{p.texto}</p>
                  </div>
                  <button
                    onClick={() => iniciar(i)}
                    className="shrink-0 rounded-md p-1.5 text-tinta-tenue hover:bg-andino-wash hover:text-andino-dark"
                    aria-label={`Ver «${p.titulo}» en pantalla`}
                    title="Ver en pantalla"
                  >
                    <Eye className="h-4 w-4" />
                  </button>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </Sheet>

      {recorrido && <Recorrido pasos={recorrido} inicio={inicio} onCerrar={() => setRecorrido(null)} />}
    </>
  );
}

/** Recorrido guiado: oscurece la pantalla y resalta cada componente con su explicación. */
function Recorrido({ pasos, inicio, onCerrar }: { pasos: PasoGuia[]; inicio: number; onCerrar: () => void }) {
  const [i, setI] = useState(inicio);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const paso = pasos[i];

  const medir = useCallback(() => {
    const el = buscar(paso.id);
    setRect(el ? el.getBoundingClientRect() : null);
  }, [paso.id]);

  useLayoutEffect(() => {
    const el = buscar(paso.id);
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    const t = setTimeout(medir, 380);
    medir();
    return () => clearTimeout(t);
  }, [paso.id, medir]);

  useEffect(() => {
    window.addEventListener("scroll", medir, true);
    window.addEventListener("resize", medir);
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
      if (e.key === "ArrowRight") setI((x) => Math.min(pasos.length - 1, x + 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
    };
    window.addEventListener("keydown", h);
    return () => {
      window.removeEventListener("scroll", medir, true);
      window.removeEventListener("resize", medir);
      window.removeEventListener("keydown", h);
    };
  }, [medir, onCerrar, pasos.length]);

  const pad = 8;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const ancho = Math.min(360, vw - 24);
  let top = vh / 2 - 90;
  let left = vw / 2 - ancho / 2;
  if (rect) {
    const abajo = rect.bottom + pad + 12;
    const cabeAbajo = abajo + 200 < vh;
    const cabeArriba = rect.top - pad - 212 > 0;
    top = cabeAbajo ? abajo : cabeArriba ? rect.top - pad - 212 : Math.max(12, vh - 222);
    left = Math.min(Math.max(12, rect.left + rect.width / 2 - ancho / 2), vw - ancho - 12);
  }

  return (
    <div className="pointer-events-none fixed inset-0 z-[1500]" role="dialog" aria-modal="false" aria-label="Recorrido guiado">
      {rect ? (
        <div
          className="absolute rounded-xl ring-2 ring-terracota transition-all duration-300 ease-out"
          style={{
            top: rect.top - pad,
            left: rect.left - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: "0 0 0 9999px rgba(14,59,38,0.55)",
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-andino-deep/55" />
      )}
      <div
        className="pointer-events-auto absolute animate-aparecer rounded-2xl border border-linea bg-white p-4 shadow-alza transition-all duration-300"
        style={{ top, left, width: ancho }}
      >
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold text-terracota">
            Paso {i + 1} de {pasos.length}
          </span>
          <button onClick={onCerrar} aria-label="Salir del recorrido" className="rounded-md p-1 text-tinta-tenue hover:bg-andino-wash">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-1 font-display text-lg font-semibold text-tinta">{paso.titulo}</div>
        <p className="mt-1 text-sm leading-relaxed text-tinta-suave">{paso.texto}</p>
        <div className="mt-3 flex items-center gap-1.5">
          {pasos.map((_, k) => (
            <span key={k} className={cn("h-1.5 rounded-full transition-all", k === i ? "w-5 bg-andino" : "w-1.5 bg-linea")} />
          ))}
          <span className="flex-1" />
          <Button size="sm" variant="ghost" onClick={() => setI((x) => Math.max(0, x - 1))} disabled={i === 0}>
            <ArrowLeft />
          </Button>
          {i < pasos.length - 1 ? (
            <Button size="sm" onClick={() => setI((x) => x + 1)}>
              Siguiente <ArrowRight />
            </Button>
          ) : (
            <Button size="sm" onClick={onCerrar}>
              Entendido
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
