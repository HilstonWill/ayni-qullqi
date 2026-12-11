"use client";
// Asistente «Masi»: burbuja flotante abajo a la derecha, en todas las pantallas.
// Responde con la información de la propia plataforma (lib/asistente.ts). No usa IA ni internet:
// lo que la persona escribe se busca en su navegador y no se envía a ningún servidor.
import { Send, X } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { EVENTO_ABRIR_GUIA } from "@/components/guia/Guia";
import { LogoIcon } from "@/components/Logo";
import { Escuchar } from "@/components/mype/Escuchar";
import { buscar, type Enlace, type Respuesta, sugerencias } from "@/lib/asistente";
import { vistaDeRuta } from "@/lib/guias";
import { cn } from "@/lib/utils";

interface Mensaje {
  de: "masi" | "usted";
  texto: string;
  enlaces?: Enlace[];
  guia?: boolean;
  otras?: Respuesta[];
}

const SALUDO: Mensaje = {
  de: "masi",
  texto: "¡Hola! Soy Masi, su ayudante en Qullqi Masi. Pregúnteme lo que quiera de la plataforma o toque una pregunta.",
};

/** Icono propio: la gota con la moneda de Qullqi Masi dentro de un globo de chat. */
export function IconoMasi({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <path d="M32 6c15 0 27 10.5 27 24S47 54 32 54c-3 0-5.9-.4-8.6-1.2L12 59l2.6-10.6C8.6 44 5 37.4 5 30 5 16.5 17 6 32 6Z" fill="#FFFFFF" />
      <path d="M32 13c-5.5 8-10.5 13-10.5 19a10.5 10.5 0 0 0 21 0c0-6-5-11-10.5-19Z" fill="#1D4ED8" />
      <path d="M32 13c-3 4.6-6 8-7.6 11.6" stroke="#60A5FA" strokeWidth="2" fill="none" strokeLinecap="round" />
      <circle cx="32" cy="33" r="6.2" fill="#F59E0B" stroke="#0D9488" strokeWidth="1.8" />
      <path d="M29.3 33h5.4M32 30.3v5.4" stroke="#0F766E" strokeWidth="1.8" strokeLinecap="round" />
    </svg>
  );
}

export function Asistente() {
  const path = usePathname() ?? "/";
  const [abierto, setAbierto] = useState(false);
  const [mensajes, setMensajes] = useState<Mensaje[]>([SALUDO]);
  const [texto, setTexto] = useState("");
  const lista = useRef<HTMLDivElement>(null);
  const entrada = useRef<HTMLInputElement>(null);
  const hayGuia = vistaDeRuta(path) !== null;
  const conBarraMovil = path.startsWith("/mype");
  const sugeridas = sugerencias(path);

  useEffect(() => {
    lista.current?.scrollTo({ top: lista.current.scrollHeight, behavior: "smooth" });
  }, [mensajes, abierto]);

  useEffect(() => {
    if (!abierto) return;
    const t = window.setTimeout(() => entrada.current?.focus(), 50);
    const tecla = (e: KeyboardEvent) => e.key === "Escape" && setAbierto(false);
    window.addEventListener("keydown", tecla);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener("keydown", tecla);
    };
  }, [abierto]);

  const responder = (r: Respuesta): Mensaje => ({
    de: "masi",
    texto: r.texto,
    enlaces: r.enlaces,
    guia: r.id === "guia" && hayGuia,
  });

  const preguntar = (q: string, directa?: Respuesta) => {
    const limpia = q.trim();
    if (!limpia) return;
    const encontradas = directa ? [directa] : buscar(limpia);
    const nuevo: Mensaje = encontradas[0]
      ? { ...responder(encontradas[0]), otras: encontradas.slice(1) }
      : {
          de: "masi",
          texto:
            "No encontré eso en la plataforma. Pruebe con otras palabras (por ejemplo «préstamo», «El Niño», «mis datos») o elija una de estas preguntas:",
          otras: sugeridas,
          guia: hayGuia,
        };
    setMensajes((m) => [...m, { de: "usted", texto: limpia }, nuevo]);
    setTexto("");
  };

  const abrirGuia = () => {
    setAbierto(false);
    window.setTimeout(() => window.dispatchEvent(new Event(EVENTO_ABRIR_GUIA)), 150);
  };

  return (
    <div className="print:hidden">
      {abierto && (
        <section
          role="dialog"
          aria-label="Masi, ayudante de Qullqi Masi"
          className={cn(
            "fixed inset-x-2 z-[950] flex max-h-[min(72vh,620px)] flex-col overflow-hidden rounded-2xl border border-linea bg-white shadow-[0_20px_60px_rgba(15,23,42,0.25)] sm:inset-x-auto sm:right-5 sm:w-[380px]",
            conBarraMovil ? "bottom-[148px] sm:bottom-24" : "bottom-24",
          )}
        >
          <header className="flex items-center gap-3 bg-andino-deep px-4 py-3 text-white">
            <LogoIcon className="h-9 w-9" />
            <div className="mr-auto leading-tight">
              <p className="font-display text-base font-bold">Masi</p>
              <p className="text-xs text-white/75">Su ayudante en Qullqi Masi</p>
            </div>
            <button
              onClick={() => setAbierto(false)}
              aria-label="Cerrar ayudante"
              className="rounded-full p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </header>

          <div ref={lista} className="flex-1 space-y-3 overflow-y-auto bg-andino-wash/60 px-3 py-3" aria-live="polite">
            {mensajes.map((m, i) => (
              <div key={i} className={cn("flex", m.de === "usted" ? "justify-end" : "justify-start")}>
                <div
                  className={cn(
                    "max-w-[88%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm",
                    m.de === "usted" ? "rounded-br-md bg-andino text-white" : "rounded-bl-md bg-white text-tinta",
                  )}
                >
                  <p>{m.texto}</p>
                  {m.de === "masi" && i > 0 && <Escuchar texto={m.texto} className="mt-1.5" />}
                  {(m.enlaces?.length || m.guia) && (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {m.enlaces?.map((e) => (
                        <Link
                          key={e.href}
                          href={e.href}
                          onClick={() => setAbierto(false)}
                          className="rounded-full bg-andino-light px-3 py-1 text-xs font-semibold text-andino-dark transition hover:bg-andino hover:text-white"
                        >
                          {e.label} →
                        </Link>
                      ))}
                      {m.guia && (
                        <button
                          onClick={abrirGuia}
                          className="rounded-full bg-terracota-light px-3 py-1 text-xs font-semibold text-terracota-dark transition hover:bg-terracota hover:text-white"
                        >
                          Ver la guía de esta pantalla
                        </button>
                      )}
                    </div>
                  )}
                  {m.otras && m.otras.length > 0 && (
                    <div className="mt-2 border-t border-linea pt-2">
                      {m.de === "masi" && m.enlaces && <p className="mb-1 text-xs text-tinta-tenue">También puede interesarle:</p>}
                      <div className="flex flex-col items-start gap-1">
                        {m.otras.map((o) => (
                          <button
                            key={o.id}
                            onClick={() => preguntar(o.pregunta, o)}
                            className="text-left text-xs font-semibold text-andino underline-offset-2 hover:underline"
                          >
                            {o.pregunta}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
            {mensajes.length === 1 && (
              <div className="flex flex-wrap gap-1.5 pl-1">
                {sugeridas.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => preguntar(s.pregunta, s)}
                    className="rounded-full border border-andino/30 bg-white px-3 py-1.5 text-xs font-semibold text-andino transition hover:border-andino hover:bg-andino-light"
                  >
                    {s.pregunta}
                  </button>
                ))}
                {hayGuia && (
                  <button
                    onClick={abrirGuia}
                    className="rounded-full border border-terracota/30 bg-white px-3 py-1.5 text-xs font-semibold text-terracota transition hover:border-terracota hover:bg-terracota-light"
                  >
                    Guía de esta pantalla
                  </button>
                )}
              </div>
            )}
          </div>

          <form
            className="flex items-center gap-2 border-t border-linea bg-white p-2.5"
            onSubmit={(e) => {
              e.preventDefault();
              preguntar(texto);
            }}
          >
            <input
              ref={entrada}
              value={texto}
              onChange={(e) => setTexto(e.target.value)}
              placeholder="Escriba su pregunta…"
              aria-label="Su pregunta"
              autoComplete="off"
              maxLength={200}
              className="min-w-0 flex-1 rounded-full border border-linea bg-andino-wash/50 px-4 py-2.5 text-sm outline-none transition focus:border-andino focus:bg-white"
            />
            <button
              type="submit"
              aria-label="Enviar pregunta"
              disabled={!texto.trim()}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-andino text-white transition hover:bg-andino-dark disabled:opacity-40"
            >
              <Send className="h-4 w-4" />
            </button>
          </form>
          <p className="bg-white px-3 pb-2 text-center text-[11px] leading-snug text-tinta-tenue">
            Responde con la información de la plataforma. No usa IA: lo que escribe no sale de su equipo.
          </p>
        </section>
      )}

      <button
        onClick={() => setAbierto((a) => !a)}
        aria-label={abierto ? "Cerrar ayudante Masi" : "Abrir ayudante Masi: resuelva sus dudas"}
        aria-expanded={abierto}
        title="Masi, su ayudante"
        className={cn(
          "group fixed right-4 z-[950] flex h-16 w-16 items-center justify-center rounded-full bg-gradient-to-br from-andino to-andino-deep shadow-[0_10px_30px_rgba(29,78,216,0.45)] ring-4 ring-white transition hover:scale-105 focus-visible:outline-none focus-visible:ring-oro sm:right-5",
          conBarraMovil ? "bottom-[80px] sm:bottom-5" : "bottom-5",
        )}
      >
        {!abierto && <span className="absolute inset-0 -z-10 animate-ping rounded-full bg-andino/30 [animation-duration:2.5s]" />}
        {abierto ? <X className="h-7 w-7 text-white" /> : <IconoMasi className="h-10 w-10 transition group-hover:rotate-[-6deg]" />}
        {!abierto && (
          <span className="absolute -top-1 -right-1 flex h-5 min-w-5 items-center justify-center rounded-full bg-oro px-1 text-[11px] font-bold text-tinta ring-2 ring-white">
            ?
          </span>
        )}
      </button>
    </div>
  );
}
