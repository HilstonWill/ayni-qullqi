"use client";
import { soles } from "@ayni/financial-engine";
import { ChevronLeft, ChevronRight, Pause, Play, RotateCcw } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { compararPlanes, type EntradaPlanes, MESES, MESES_LARGO } from "@/lib/calendario";
import { cn } from "@/lib/utils";

/**
 * Reproducción interactiva de un año del negocio, mes a mes: cuánto vende, qué pasa y cómo queda su dinero
 * con cuota fija frente a cuota según temporada. Avanza sola al entrar en pantalla; se puede pausar,
 * mover mes a mes o cambiar la velocidad.
 */
export function Reproductor({ entrada, oscuro = false, titulo }: { entrada: EntradaPlanes; oscuro?: boolean; titulo?: string }) {
  const r = compararPlanes(entrada);
  const n = r.meses.length;
  const [k, setK] = useState(0);
  const [play, setPlay] = useState(false);
  const [vel, setVel] = useState(1);
  const ref = useRef<HTMLDivElement>(null);
  const tocado = useRef(false);

  // Empieza solo al entrar en pantalla (si el usuario no pidió menos movimiento) y se pausa al salir.
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e) return;
        if (!e.isIntersecting) setPlay(false);
        else if (!reducido && !tocado.current) setPlay(true);
      },
      { threshold: 0.35 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!play) return;
    const t = window.setTimeout(() => {
      if (k >= n - 1) setPlay(false);
      else setK(k + 1);
    }, 2400 / vel);
    return () => window.clearTimeout(t);
  }, [play, k, n, vel]);

  const usuario = (f: () => void) => {
    tocado.current = true;
    f();
  };

  const mes = r.meses[k]!;
  const alta = entrada.mesesAlta.includes(mes);
  const golpe = entrada.golpe?.meses.includes(mes) ?? false;
  const antes = k > 0 ? r.meses[k - 1]! : null;
  const golpeAntes = antes !== null && (entrada.golpe?.meses.includes(antes) ?? false);
  const altaAntes = antes !== null && entrada.mesesAlta.includes(antes);
  const flujo = r.flujoBase[k]!;
  const plan = r.temporada;

  let frase: string;
  if (k === 0) frase = `Empieza con ${soles(entrada.ahorros)} ahorrados y un préstamo de ${soles(entrada.monto)}.`;
  else if (golpe && !golpeAntes) frase = "Llega El Niño: menos turistas y suben los insumos.";
  else if (k === n - 1 && plan) frase = `Lo peor del año: ${soles(r.fija.minimo)} con cuota fija y ${soles(plan.minimo)} por temporada.`;
  else if (alta && !altaAntes) frase = `Empieza la temporada alta: vende ${soles(r.ventas[k]!)} al mes.`;
  else if (golpe) frase = flujo < 0 ? `El negocio pierde ${soles(-flujo)} este mes, aun sin cuota.` : "Sigue el golpe: vende menos.";
  else frase = flujo >= 0 ? `Vende ${soles(r.ventas[k]!)}; le quedan ${soles(flujo)} antes de la cuota.` : `Vende ${soles(r.ventas[k]!)} y no le alcanza.`;

  // Gráfico: saldo acumulado de cada plan hasta el mes actual.
  const W = 560;
  const H = 200;
  const todos = [entrada.ahorros, ...r.fija.saldos, ...(plan?.saldos ?? [])];
  const max = Math.max(...todos, 0);
  const min = Math.min(...todos, 0);
  const x = (i: number) => 24 + (i / n) * (W - 48);
  const y = (v: number) => 12 + ((max - v) / (max - min || 1)) * (H - 24);
  const linea = (saldos: number[]) =>
    [entrada.ahorros, ...saldos.slice(0, k + 1)].map((v, i) => `${i === 0 ? "M" : "L"}${x(i).toFixed(1)} ${y(v).toFixed(1)}`).join(" ");

  const tinta = oscuro ? "text-white" : "text-tinta";
  const suave = oscuro ? "text-white/65" : "text-tinta-suave";
  const caja = oscuro ? "border-white/10 bg-white/[0.04]" : "border-linea bg-white";

  return (
    <div ref={ref} className={cn("overflow-hidden rounded-3xl border shadow-panel", caja)}>
      {titulo && <div className={cn("border-b px-5 pt-4 pb-3 text-xs font-bold uppercase tracking-wider sm:px-7", oscuro ? "border-white/10 text-sky-300" : "border-linea text-andino")}>{titulo}</div>}
      <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[0.9fr_1.1fr]">
        <div aria-live="polite">
          <span
            className={cn(
              "inline-flex rounded-full px-3 py-1 text-xs font-bold uppercase tracking-wide",
              golpe ? "bg-amber-400/90 text-amber-950" : alta ? "bg-andino text-white" : oscuro ? "bg-white/10 text-white/80" : "bg-arena text-tinta-suave",
            )}
          >
            {golpe ? "El Niño" : alta ? "Temporada alta" : "Temporada baja"}
          </span>
          <div key={k} className="entrar-pagina">
            <div className={cn("mt-3 font-display text-5xl font-bold capitalize leading-none sm:text-6xl", tinta)}>{MESES_LARGO[mes - 1]}</div>
            <p className={cn("mt-4 min-h-[3.5rem] text-lg leading-snug", tinta)}>{frase}</p>
          </div>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Saldo etiqueta="Cuota fija" cuota={r.cuotaFija} saldo={r.fija.saldos[k]!} oscuro={oscuro} color="rojo" />
            {plan && <Saldo etiqueta="Por temporada" cuota={plan.cuotas[k]!} saldo={plan.saldos[k]!} oscuro={oscuro} color="azul" />}
          </div>
        </div>

        <div>
          <svg viewBox={`0 0 ${W} ${H}`} className="h-auto w-full" role="img" aria-label="Dinero acumulado mes a mes con cada plan">
            <line x1="24" x2={W - 24} y1={y(0)} y2={y(0)} stroke="currentColor" className={suave} strokeDasharray="4 4" strokeWidth="1" />
            <text x={W - 24} y={y(0) - 6} textAnchor="end" fontSize="11" className={cn("fill-current", suave)}>
              S/ 0
            </text>
            {r.meses.map((m, i) =>
              entrada.golpe?.meses.includes(m) ? <rect key={m} x={x(i)} y="0" width={(W - 48) / n} height={H} className={oscuro ? "fill-amber-400/25" : "fill-amber-400/15"} /> : null,
            )}
            <path d={linea(r.fija.saldos)} fill="none" stroke="#DC2626" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />
            {plan && <path d={linea(plan.saldos)} fill="none" stroke="#3B82F6" strokeWidth="3" strokeLinejoin="round" strokeLinecap="round" />}
            <circle cx={x(k + 1)} cy={y(r.fija.saldos[k]!)} r="5" fill="#DC2626" />
            {plan && <circle cx={x(k + 1)} cy={y(plan.saldos[k]!)} r="5" fill="#3B82F6" />}
          </svg>
          <div className={cn("mt-2 flex flex-wrap gap-4 text-sm", suave)}>
            <span className="inline-flex items-center gap-2">
              <span className="h-1 w-5 rounded bg-[#DC2626]" /> Cuota fija
            </span>
            {plan && (
              <span className="inline-flex items-center gap-2">
                <span className="h-1 w-5 rounded bg-[#3B82F6]" /> Cuota por temporada
              </span>
            )}
            {entrada.golpe && (
              <span className="inline-flex items-center gap-2">
                <span className="h-3 w-4 rounded-sm bg-amber-400/40" /> El Niño
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Controles */}
      <div className={cn("border-t px-5 py-4 sm:px-7", oscuro ? "border-white/10" : "border-linea")}>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => usuario(() => (k >= n - 1 ? (setK(0), setPlay(true)) : setPlay(!play)))}
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-andino px-4 text-sm font-semibold text-white transition hover:bg-andino-dark"
          >
            {k >= n - 1 && !play ? <RotateCcw className="h-4 w-4" /> : play ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {k >= n - 1 && !play ? "Otra vez" : play ? "Pausa" : "Reproducir"}
          </button>
          <Redondo etiqueta="Mes anterior" oscuro={oscuro} onClick={() => usuario(() => (setPlay(false), setK(Math.max(0, k - 1))))} disabled={k === 0}>
            <ChevronLeft className="h-4 w-4" />
          </Redondo>
          <Redondo etiqueta="Mes siguiente" oscuro={oscuro} onClick={() => usuario(() => (setPlay(false), setK(Math.min(n - 1, k + 1))))} disabled={k === n - 1}>
            <ChevronRight className="h-4 w-4" />
          </Redondo>
          <div className={cn("inline-flex rounded-full border p-0.5", oscuro ? "border-white/15" : "border-linea")} role="group" aria-label="Velocidad">
            {[1, 2, 4].map((v) => (
              <button
                key={v}
                onClick={() => usuario(() => setVel(v))}
                aria-pressed={vel === v}
                className={cn("h-8 rounded-full px-2.5 text-xs font-semibold", vel === v ? "bg-andino-light text-andino-dark" : suave)}
              >
                {v}×
              </button>
            ))}
          </div>
          <span className={cn("ml-auto text-sm tabular", suave)}>
            {k + 1} / {n}
          </span>
        </div>
        <div className="mt-4 grid" style={{ gridTemplateColumns: `repeat(${n}, minmax(0, 1fr))` }}>
          {r.meses.map((m, i) => {
            const g = entrada.golpe?.meses.includes(m);
            const a = entrada.mesesAlta.includes(m);
            return (
              <button key={m} onClick={() => usuario(() => (setPlay(false), setK(i)))} className="group flex flex-col items-center gap-1.5" aria-label={MESES_LARGO[m - 1]}>
                <span
                  className={cn(
                    "h-1.5 w-full",
                    g ? "bg-amber-400" : a ? "bg-andino" : oscuro ? "bg-white/20" : "bg-andino-light",
                    i === 0 && "rounded-l-full",
                    i === n - 1 && "rounded-r-full",
                  )}
                />
                <span
                  className={cn(
                    "h-3.5 w-3.5 rounded-full border-2 transition",
                    i === k ? "scale-125 border-andino bg-white shadow" : i < k ? "border-andino bg-andino" : oscuro ? "border-white/30 bg-transparent" : "border-linea bg-white",
                  )}
                />
                <span className={cn("text-[10px] font-semibold sm:text-[11px]", i === k ? tinta : suave)}>{MESES[m - 1]}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function Saldo({ etiqueta, cuota, saldo, oscuro, color }: { etiqueta: string; cuota: number; saldo: number; oscuro: boolean; color: "rojo" | "azul" }) {
  const neg = saldo < 0;
  return (
    <div className={cn("rounded-2xl border p-3", oscuro ? "border-white/10 bg-white/5" : "border-linea bg-arena/40")}>
      <div className="flex items-center gap-1.5 text-xs font-semibold">
        <span className={cn("h-2 w-2 rounded-full", color === "rojo" ? "bg-[#DC2626]" : "bg-[#3B82F6]")} />
        <span className={oscuro ? "text-white/70" : "text-tinta-suave"}>{etiqueta}</span>
      </div>
      <div className={cn("mt-1 text-xs", oscuro ? "text-white/60" : "text-tinta-suave")}>Cuota {soles(cuota)}</div>
      <div className={cn("tabular font-display text-xl font-bold", neg ? "text-red-500" : oscuro ? "text-white" : "text-tinta")}>{soles(saldo)}</div>
      <div className={cn("text-[11px]", oscuro ? "text-white/50" : "text-tinta-tenue")}>{neg ? "en rojo" : "ahorrado"}</div>
    </div>
  );
}

function Redondo({ etiqueta, onClick, disabled, oscuro, children }: { etiqueta: string; onClick: () => void; disabled?: boolean; oscuro: boolean; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      aria-label={etiqueta}
      className={cn("inline-flex h-10 w-10 items-center justify-center rounded-full border transition disabled:opacity-35", oscuro ? "border-white/15 text-white hover:bg-white/10" : "border-linea text-tinta hover:bg-andino-wash")}
    >
      {children}
    </button>
  );
}
