"use client";
import { X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useLayoutEffect, useState } from "react";
import { createPortal } from "react-dom";
import { GUIA_AUTOMATICA, GUIAS, type PasoGuia, vistaDeRuta } from "@/lib/guias";
import { cn } from "@/lib/utils";

const clave = (v: string) => `qm-guia-vista-${v}`;

/** Evento para abrir la guía de la pantalla actual desde otro componente. */
export const EVENTO_ABRIR_GUIA = "qm-abrir-guia";

function buscar(id: string): HTMLElement | null {
  const els = Array.from(document.querySelectorAll<HTMLElement>(`[data-guia="${id}"]`));
  return els.find((e) => e.offsetParent !== null || e.getClientRects().length > 0) ?? null;
}

function marcarVista(v: string) {
  try {
    localStorage.setItem(clave(v), "1");
  } catch {
    /* sin almacenamiento */
  }
}

/**
 * Botón «?» del menú: abre el recorrido de la vista actual. Late mientras esa guía no se ha visto.
 * En las vistas principales se abre solo la primera vez.
 */
export function GuiaBoton({ className }: { className?: string }) {
  const path = usePathname() ?? "/";
  const vista = vistaDeRuta(path);
  const [nueva, setNueva] = useState(false);
  const [abierta, setAbierta] = useState(false);

  useEffect(() => {
    setAbierta(false);
    if (!vista) return;
    let vista0 = false;
    try {
      vista0 = !!localStorage.getItem(clave(vista));
    } catch {
      vista0 = true;
    }
    setNueva(!vista0);
    if (!vista0 && GUIA_AUTOMATICA.includes(vista)) {
      const t = window.setTimeout(() => setAbierta(true), 1200);
      return () => window.clearTimeout(t);
    }
  }, [vista]);

  // El asistente «Masi» puede pedir que se abra la guía de esta pantalla.
  useEffect(() => {
    const abrir = () => setAbierta(true);
    window.addEventListener(EVENTO_ABRIR_GUIA, abrir);
    return () => window.removeEventListener(EVENTO_ABRIR_GUIA, abrir);
  }, []);

  if (!vista) return null;
  const guia = GUIAS[vista];

  const cerrar = () => {
    setAbierta(false);
    setNueva(false);
    marcarVista(vista);
  };

  return (
    <>
      <button
        onClick={() => setAbierta(true)}
        aria-label={`Guía: ${guia.titulo}`}
        title="Guía de esta pantalla"
        className={cn(
          "relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border-2 border-andino/30 bg-white font-display text-lg font-bold text-andino transition hover:border-andino hover:bg-andino-wash focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-andino",
          className,
        )}
      >
        {nueva && <span className="absolute inset-[-5px] animate-ping rounded-full border-2 border-andino/40" />}?
      </button>
      {abierta && createPortal(<Recorrido titulo={guia.titulo} intro={guia.intro} pasos={guia.pasos} onCerrar={cerrar} />, document.body)}
    </>
  );
}

/** Recorrido: bienvenida centrada y luego cada parte resaltada con una tarjeta pequeña al lado. */
function Recorrido({ titulo, intro, pasos: todos, onCerrar }: { titulo: string; intro: string; pasos: PasoGuia[]; onCerrar: () => void }) {
  // Solo los pasos cuyo elemento está en pantalla; el primero es la bienvenida.
  const [pasos] = useState<(PasoGuia | null)[]>(() => [null, ...todos.filter((p) => buscar(p.id))]);
  const [i, setI] = useState(0);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [vw, setVw] = useState(1200);
  const [vh, setVh] = useState(800);
  const paso = pasos[i] ?? null;
  const total = pasos.length;

  const medir = useCallback(() => {
    setVw(window.innerWidth);
    setVh(window.innerHeight);
    const el = paso ? buscar(paso.id) : null;
    setRect(el ? el.getBoundingClientRect() : null);
  }, [paso]);

  useLayoutEffect(() => {
    const el = paso ? buscar(paso.id) : null;
    el?.scrollIntoView({ behavior: "smooth", block: "center" });
    medir();
    const t = window.setTimeout(medir, 450);
    return () => window.clearTimeout(t);
  }, [paso, medir]);

  useEffect(() => {
    window.addEventListener("scroll", medir, true);
    window.addEventListener("resize", medir);
    const h = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCerrar();
      if (e.key === "ArrowRight") setI((x) => Math.min(total - 1, x + 1));
      if (e.key === "ArrowLeft") setI((x) => Math.max(0, x - 1));
    };
    window.addEventListener("keydown", h);
    return () => {
      window.removeEventListener("scroll", medir, true);
      window.removeEventListener("resize", medir);
      window.removeEventListener("keydown", h);
    };
  }, [medir, onCerrar, total]);

  const movil = vw < 640;
  const ancho = Math.min(380, vw - 24);
  const alto = 236;
  const pad = 8;
  let estilo: React.CSSProperties;
  if (!rect) {
    estilo = { top: Math.max(16, vh / 2 - alto / 2), left: vw / 2 - ancho / 2, width: ancho };
  } else if (movil) {
    // En el celular, la tarjeta va abajo, sobre la barra de secciones.
    estilo = { bottom: 92, left: 12, right: 12 };
  } else {
    const abajo = rect.bottom + pad + 14;
    const arriba = rect.top - pad - 14 - alto;
    const top = abajo + alto < vh ? abajo : arriba > 8 ? arriba : vh - alto - 16;
    const left = Math.min(Math.max(12, rect.right - ancho), vw - ancho - 12);
    estilo = { top, left, width: ancho };
  }

  const primero = i === 0;
  const ultimo = i === total - 1;

  return (
    <div className="fixed inset-0 z-[1500]" role="dialog" aria-modal="true" aria-label={`Guía: ${titulo}`}>
      {/* Fondo: oscurece todo menos la parte resaltada. Tocarlo no cierra para evitar salidas por error. */}
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-2xl ring-[3px] ring-sky-400 transition-all duration-300 ease-out"
          style={{
            top: rect.top - pad,
            left: rect.left - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: "0 0 0 9999px rgba(15,23,42,0.45), 0 0 24px 4px rgba(56,189,248,0.45)",
          }}
        />
      ) : (
        <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-[2px]" />
      )}

      <div key={i} className="entrar-pagina absolute rounded-3xl border border-andino/20 bg-white p-5 shadow-2xl" style={estilo}>
        <div className="h-1.5 overflow-hidden rounded-full bg-andino-light">
          <div className="h-full rounded-full bg-andino transition-all duration-500" style={{ width: `${((i + 1) / total) * 100}%` }} />
        </div>
        <div className="mt-4 flex items-start justify-between gap-3">
          <div className="text-xs font-bold uppercase tracking-widest text-andino">
            Paso {i + 1} de {total}
          </div>
          <button onClick={onCerrar} aria-label="Cerrar la guía" className="-mt-1 flex h-8 w-8 items-center justify-center rounded-full border border-linea text-tinta-suave hover:bg-andino-wash">
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="mt-1 font-display text-xl font-bold text-tinta">{paso ? paso.titulo : titulo}</div>
        <p className="mt-1.5 text-[15px] leading-relaxed text-tinta-suave">{paso ? paso.texto : intro}</p>
        <div className="mt-4 flex justify-center gap-1.5" aria-hidden>
          {pasos.map((_, k) => (
            <span key={k} className={cn("h-1.5 rounded-full transition-all", k === i ? "w-5 bg-andino" : "w-1.5 bg-linea")} />
          ))}
        </div>
        <div className="mt-4 flex items-center justify-between gap-2">
          <button
            onClick={() => (primero ? onCerrar() : setI(i - 1))}
            className="min-h-10 rounded-full border border-linea px-4 text-sm font-semibold text-tinta hover:bg-andino-wash"
          >
            {primero ? "Saltar" : "Anterior"}
          </button>
          <button
            onClick={() => (ultimo ? onCerrar() : setI(i + 1))}
            className="min-h-10 rounded-full bg-andino px-5 text-sm font-semibold text-white shadow-panel hover:bg-andino-dark"
            autoFocus
          >
            {primero ? (total > 1 ? "Empezar" : "Entendido") : ultimo ? "Listo" : "Siguiente"}
          </button>
        </div>
        <p className="mt-3 text-center text-xs text-tinta-tenue">Puede volver a verla con el botón «?» del menú.</p>
      </div>
    </div>
  );
}
