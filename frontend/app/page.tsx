import { AnioTelares } from "@/components/inicio/AnioTelares";
import { MapaPortada } from "@/components/inicio/MapaPortada";
import { ArrowRight, FileText, HandCoins, Lock, NotebookPen, Play, ShieldCheck, Sparkles, XCircle, Zap } from "lucide-react";
import Link from "next/link";
import { Aparecer, Inclinacion, Mosaico, Parallax } from "@/components/inicio/Efectos";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PASOS = [
  { icono: NotebookPen, titulo: "Cuente sus números", texto: "5 preguntas, sin papeles." },
  { icono: Zap, titulo: "Vea qué pasaría", texto: "Sequía, helada, mala temporada…" },
  { icono: HandCoins, titulo: "Sepa cuánto puede pedir", texto: "Una cuota que sí pueda pagar." },
  { icono: FileText, titulo: "Lleve su carpeta", texto: "Un PDF para la caja o el banco." },
];

const NEGOCIOS = [
  {
    escena: "cacao" as const,
    titulo: "Cacao y chocolate",
    texto: "Sequía, riego y un solo proveedor.",
    velocidad: 0.05,
  },
  {
    escena: "telar" as const,
    titulo: "Textiles y telares",
    texto: "Turismo y pocos meses buenos.",
    velocidad: -0.03,
  },
  {
    escena: "alpaca" as const,
    titulo: "Alpaca, comercio y servicios",
    texto: "Helada, robo y ventas que bajan.",
    velocidad: 0.07,
  },
];

/** Siluetas de cerros para el fondo, en capas que se mueven a distinta velocidad. */
function Cerros({ d, color }: { d: string; color: string }) {
  return (
    <svg viewBox="0 0 1440 320" preserveAspectRatio="none" className="h-full w-full" aria-hidden>
      <path d={d} fill={color} />
    </svg>
  );
}

function Tarjeta({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("rounded-2xl border border-white/60 bg-white/95 px-4 py-3 text-tinta shadow-[0_18px_40px_-12px_rgba(15,23,42,0.45)] backdrop-blur", className)}>
      {children}
    </div>
  );
}

export default function Inicio() {
  return (
    <main className="overflow-x-clip">
      {/* ── Portada ─────────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden bg-andino-deep text-white">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <div className="absolute -left-40 -top-40 h-[34rem] w-[34rem] rounded-full bg-andino/40 blur-3xl" />
          <div className="absolute -right-32 top-24 h-[28rem] w-[28rem] rounded-full bg-terracota/30 blur-3xl" />
          <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "28px 28px" }} />
          <Parallax velocidad={0.12} className="absolute inset-x-0 bottom-0 h-56">
            <Cerros d="M0 200 L160 120 L300 170 L470 70 L640 160 L820 90 L1000 170 L1180 100 L1440 180 L1440 320 L0 320Z" color="#1E3A8A" />
          </Parallax>
          <Parallax velocidad={0.22} className="absolute inset-x-0 -bottom-6 h-48">
            <Cerros d="M0 240 Q240 150 480 220 T960 210 T1440 200 L1440 320 L0 320Z" color="#1a3170" />
          </Parallax>
          <Parallax velocidad={0.34} className="absolute inset-x-0 -bottom-10 h-36">
            <Cerros d="M0 270 Q300 210 620 260 T1440 250 L1440 320 L0 320Z" color="#14234f" />
          </Parallax>
        </div>

        <div className="mx-auto grid max-w-7xl items-center gap-14 px-4 pb-28 pt-14 sm:px-6 lg:min-h-[calc(100vh-88px)] lg:grid-cols-[1.02fr_1fr] lg:pb-36 lg:pt-10">
          <div>
            <Aparecer>
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-sm font-medium text-white/90">
                <Sparkles className="h-4 w-4 text-[#FDE68A]" /> Finanzas para la micro y pequeña empresa de Cusco
              </span>
            </Aparecer>
            <Aparecer retraso={120}>
              <h1 className="mt-5 font-display text-[clamp(2.4rem,5.2vw,4.2rem)] font-bold leading-[1.04] tracking-tight">
                ¿Cuánto aguanta su negocio{" "}
                <span className="bg-gradient-to-r from-[#93C5FD] via-white to-[#5EEAD4] bg-clip-text text-transparent">si pasa algo?</span>
              </h1>
            </Aparecer>
            <Aparecer retraso={240}>
              <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/75">
                Sepa en 5 minutos cuánto aguanta, cuánto puede pedir y qué hacer. Gratis.
              </p>
            </Aparecer>
            <Aparecer retraso={360}>
              <div className="mt-8 flex flex-wrap gap-3" data-guia="hero">
                <Link href="/mype" className={cn(buttonVariants({ size: "lg" }), "bg-white text-andino-deep shadow-lg hover:bg-white/90")}>
                  Empezar con mi negocio <ArrowRight />
                </Link>
                <Link href="/demo" className={cn(buttonVariants({ size: "lg", variant: "acento" }), "shadow-lg")}>
                  <Play /> Ver demostración
                </Link>
              </div>
            </Aparecer>
            <Aparecer retraso={480}>
              <dl className="mt-10 grid max-w-lg grid-cols-3 gap-4 border-t border-white/15 pt-6">
                {[
                  ["5", "preguntas para empezar"],
                  ["17", "riesgos para probar"],
                  ["0", "datos enviados a internet"],
                ].map(([n, t]) => (
                  <div key={t}>
                    <dt className="sr-only">{t}</dt>
                    <dd className="font-display text-3xl font-bold">{n}</dd>
                    <dd className="text-sm leading-snug text-white/65">{t}</dd>
                  </div>
                ))}
              </dl>
            </Aparecer>
          </div>

          <Parallax velocidad={-0.08}>
            <Inclinacion className="relative mx-auto aspect-[5/4] w-full max-w-[560px]" maximo={9}>
              <div className="absolute inset-4 rounded-[1.5rem] bg-black/40 blur-2xl" style={{ transform: "translateZ(-80px)" }} />
              <Mosaico escena="andes" columnas={5} filas={4} className="h-full w-full" retraso={200} />
              <div className="absolute left-2 top-8 sm:-left-10" style={{ transform: "translateZ(90px)" }}>
                <Aparecer retraso={1900}>
                  <Tarjeta>
                    <div className="text-xs text-tinta-suave">Taller de telares</div>
                    <div className="font-semibold">Vende más de abril a setiembre</div>
                  </Tarjeta>
                </Aparecer>
              </div>
              <div className="absolute right-2 top-[42%] sm:-right-8" style={{ transform: "translateZ(130px)" }}>
                <Aparecer retraso={2150}>
                  <Tarjeta>
                    <div className="text-xs text-tinta-suave">Cuota fija + El Niño</div>
                    <div className="flex items-center gap-1.5 font-semibold text-semaforo-rojo">
                      <XCircle className="h-4 w-4" /> En rojo desde diciembre
                    </div>
                  </Tarjeta>
                </Aparecer>
              </div>
              <div className="absolute -bottom-6 left-6 sm:left-10" style={{ transform: "translateZ(110px)" }}>
                <Aparecer retraso={2400}>
                  <Tarjeta>
                    <div className="text-xs text-tinta-suave">Cuota según temporada</div>
                    <div className="font-display text-2xl font-bold text-andino-dark">72 % menos déficit</div>
                    <div className="text-xs text-tinta-suave">S/ 0 de diciembre a marzo</div>
                  </Tarjeta>
                </Aparecer>
              </div>
            </Inclinacion>
            <p className="mt-16 text-center text-xs text-white/50">Caso real de un taller de telares, sin nombre. Algunos montos son estimados.</p>
          </Parallax>
        </div>
      </section>

      {/* ── Mapa de Cusco: lo primero después de la presentación ─────────── */}
      <section className="relative bg-andino-deep text-white">
        <div className="mx-auto max-w-6xl px-4 pb-16 pt-4 sm:px-6">
          <Aparecer className="mb-8 text-center">
            <div className="text-sm font-semibold uppercase tracking-wider text-sky-300">Mapa de Cusco</div>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-bold leading-tight">¿Hay alerta en su distrito?</h2>
            <p className="mt-2 text-lg text-white/70">Toque su distrito. Colores de ejemplo para la demostración.</p>
          </Aparecer>
          <div className="overflow-hidden rounded-3xl bg-white p-2 text-tinta shadow-2xl sm:p-3" data-guia="mapa-inicio">
            <MapaPortada />
          </div>
          <div className="mt-5 text-center">
            <Link href="/estado" className="inline-flex min-h-11 items-center rounded-full bg-white px-5 font-semibold text-andino-deep hover:bg-white/90">
              Ver el mapa completo →
            </Link>
          </div>
        </div>
      </section>

      {/* ── Un año del taller (reproducción interactiva) ─────────────────── */}
      <section className="relative bg-andino-deep text-white">
        <div className="mx-auto max-w-6xl px-4 pb-20 pt-4 sm:px-6">
          <Aparecer className="mb-8 text-center">
            <div className="text-sm font-semibold uppercase tracking-wider text-sky-300">Un caso real</div>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-bold leading-tight">Un año del taller de telares</h2>
            <p className="mt-2 text-lg text-white/70">Mire mes a mes qué pasa con su dinero.</p>
          </Aparecer>
          <div data-guia="anio">
            <AnioTelares />
          </div>
        </div>
      </section>

      {/* ── Para quién ──────────────────────────────────────── */}
      <section className="relative bg-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6">
          <Aparecer className="mx-auto max-w-2xl text-center">
            <div className="text-sm font-semibold uppercase tracking-wider text-terracota">Pensado para negocios como el suyo</div>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-bold leading-tight">Cada negocio tiene sus propios golpes</h2>
            <p className="mt-3 text-lg text-tinta-suave">Vea cómo quedaría su dinero.</p>
          </Aparecer>
          <div className="mt-14 grid gap-8 md:grid-cols-3" data-guia="negocios">
            {NEGOCIOS.map(({ escena, titulo, texto, velocidad }, i) => (
              <Parallax key={titulo} velocidad={velocidad} relativo>
                <Aparecer retraso={i * 120}>
                  <article className="overflow-hidden rounded-3xl border border-linea bg-white shadow-panel transition duration-300 hover:-translate-y-1 hover:shadow-xl">
                    <div className="relative aspect-[4/3]" style={{ perspective: "900px" }}>
                      <Mosaico escena={escena} columnas={3} filas={3} retraso={i * 150} redondeo="0" className="h-full w-full" />
                    </div>
                    <div className="p-6">
                      <h3 className="font-display text-xl font-bold">{titulo}</h3>
                      <p className="mt-1.5 text-tinta-suave">{texto}</p>
                    </div>
                  </article>
                </Aparecer>
              </Parallax>
            ))}
          </div>
        </div>
      </section>

      {/* ── Cómo funciona ───────────────────────────────────── */}
      <section className="bg-andino-wash">
        <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6" data-guia="como">
          <Aparecer className="text-center">
            <h2 className="font-display text-[clamp(1.9rem,3.4vw,2.8rem)] font-bold">Cómo funciona</h2>
            <p className="mt-2 text-lg text-tinta-suave">4 pasos, desde su celular.</p>
          </Aparecer>
          <div className="relative mt-14">
            <div className="absolute left-[12%] right-[12%] top-7 hidden h-0.5 bg-gradient-to-r from-andino/0 via-andino/40 to-andino/0 lg:block" aria-hidden />
            <ol className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
              {PASOS.map(({ icono: I, titulo, texto }, i) => (
                <li key={titulo}>
                  <Aparecer retraso={i * 140} className="relative text-center">
                    <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-andino text-white shadow-lg shadow-andino/30">
                      <I className="h-6 w-6" />
                    </span>
                    <div className="mt-4 text-sm font-semibold text-terracota">Paso {i + 1}</div>
                    <h3 className="font-display text-xl font-bold">{titulo}</h3>
                    <p className="mt-1 text-tinta-suave">{texto}</p>
                  </Aparecer>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      {/* ── Cierre ──────────────────────────────────────────── */}
      <section className="relative isolate overflow-hidden bg-andino-deep text-white">
        <div className="pointer-events-none absolute inset-0 -z-10">
          <Parallax velocidad={0.18} relativo className="absolute inset-x-0 -bottom-10 h-48">
            <Cerros d="M0 200 L200 110 L380 170 L560 80 L760 160 L960 90 L1160 170 L1440 110 L1440 320 L0 320Z" color="#1E3A8A" />
          </Parallax>
          <Parallax velocidad={0.32} relativo className="absolute inset-x-0 -bottom-12 h-36">
            <Cerros d="M0 260 Q360 200 720 250 T1440 240 L1440 320 L0 320Z" color="#14234f" />
          </Parallax>
        </div>
        <div className="mx-auto grid max-w-5xl gap-8 px-4 py-20 sm:px-6 md:grid-cols-[auto_1fr] md:items-center">
          <Aparecer>
            <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-white/10 ring-1 ring-white/20">
              <Lock className="h-8 w-8" />
            </span>
          </Aparecer>
          <Aparecer retraso={120}>
            <h2 className="font-display text-3xl font-bold">Sus datos son suyos</h2>
            <p className="mt-2 max-w-2xl text-lg text-white/75">
              Todo se calcula en su celular. Nada se envía. Versión de prueba: no da créditos.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/mype" className={cn(buttonVariants({ size: "lg" }), "bg-white text-andino-deep hover:bg-white/90")}>
                Empezar ahora <ArrowRight />
              </Link>
              <Link
                href="/aliados"
                className={cn(buttonVariants({ size: "lg", variant: "outline" }), "border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white")}
              >
                Soy entidad o institución
              </Link>
            </div>
          </Aparecer>
        </div>
      </section>
    </main>
  );
}
