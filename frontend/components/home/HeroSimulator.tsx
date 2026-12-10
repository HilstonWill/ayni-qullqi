"use client";
import { useMemo, useState } from "react";
import { NivelBadge, Soles } from "@/components/Nivel";
import { meses as textoMeses } from "@/lib/engine/format";
import { recomendar } from "@/lib/engine/recommend";
import type { EntradaMype, Sector, Supuestos } from "@/lib/engine/types";
import { useSupuestos } from "@/lib/hooks";
import { NIVEL_COLOR } from "@/lib/labels";
import { cn } from "@/lib/utils";

// MYPE de ejemplo por actividad (ficticias)
const EJEMPLOS: Array<{ id: Sector; label: string; e: EntradaMype }> = [
  { id: "alpaca_fibra", label: "Alpacas", e: { sector: "alpaca_fibra", ventasMensuales: 5000, costosVariablesPct: 0.4, costosFijosMensuales: 800, cuotaActual: 300, cajaDisponible: 4000, ultimoCreditoMonto: 6000 } },
  { id: "agricola", label: "Chacra", e: { sector: "agricola", ventasMensuales: 3500, costosVariablesPct: 0.45, costosFijosMensuales: 600, cuotaActual: 350, cajaDisponible: 2500, ultimoCreditoMonto: 5000 } },
  { id: "agroindustria", label: "Quesería", e: { sector: "agroindustria", ventasMensuales: 8000, costosVariablesPct: 0.55, costosFijosMensuales: 1500, cuotaActual: 600, cajaDisponible: 6000, ultimoCreditoMonto: 10000 } },
  { id: "textil", label: "Tejidos", e: { sector: "textil", ventasMensuales: 6000, costosVariablesPct: 0.5, costosFijosMensuales: 1100, cuotaActual: 400, cajaDisponible: 5000, ultimoCreditoMonto: 8000 } },
  { id: "servicios", label: "Turismo", e: { sector: "servicios", ventasMensuales: 7000, costosVariablesPct: 0.42, costosFijosMensuales: 1800, cuotaActual: 700, cajaDisponible: 5000, ultimoCreditoMonto: 9000 } },
];

const HORIZONTE = 12;

/** Gota que se vacía: el nivel muestra cuántos meses aguanta la caja (hasta 12). */
function Gota({ fraccion, color }: { fraccion: number; color: string }) {
  const y = 20 + (1 - fraccion) * 196;
  return (
    <svg viewBox="0 0 200 240" className="h-full w-full" aria-hidden>
      <defs>
        <clipPath id="gota-clip">
          <path d="M100 8 C 70 60, 28 100, 28 150 a72 72 0 0 0 144 0 C 172 100, 130 60, 100 8 Z" />
        </clipPath>
        <linearGradient id="gota-agua" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={color} stopOpacity="0.75" />
          <stop offset="1" stopColor={color} />
        </linearGradient>
      </defs>
      <path d="M100 8 C 70 60, 28 100, 28 150 a72 72 0 0 0 144 0 C 172 100, 130 60, 100 8 Z" fill="#F2F8F4" />
      <g clipPath="url(#gota-clip)">
        <g style={{ transform: `translateY(${y}px)`, transition: "transform 0.7s cubic-bezier(.2,.8,.2,1)" }}>
          <path d="M-20 6 Q 20 -6 60 6 T 140 6 T 220 6 V 260 H -20 Z" fill="url(#gota-agua)" style={{ transition: "fill 0.5s" }} />
        </g>
        {Array.from({ length: 11 }, (_, k) => (
          <line key={k} x1="150" x2="172" y1={20 + ((k + 1) * 196) / 12} y2={20 + ((k + 1) * 196) / 12} stroke="#14201A" strokeOpacity="0.12" />
        ))}
      </g>
      <path d="M100 8 C 70 60, 28 100, 28 150 a72 72 0 0 0 144 0 C 172 100, 130 60, 100 8 Z" fill="none" stroke="#14201A" strokeOpacity="0.15" strokeWidth="2" />
      <path d="M78 70 C 64 92, 54 110, 52 130" stroke="#fff" strokeOpacity="0.6" strokeWidth="5" strokeLinecap="round" fill="none" />
    </svg>
  );
}

export function HeroSimulator() {
  const base = useSupuestos();
  const [sector, setSector] = useState<Sector>("agroindustria");
  const [caida, setCaida] = useState(50); // % de caída de ventas

  const ej = EJEMPLOS.find((x) => x.id === sector)!;
  const r = useMemo(() => {
    // La "sequía" del deslizador reemplaza el escenario fuerte; los costos suben la mitad de la caída.
    const s: Supuestos = structuredClone(base);
    s.caidas[sector].fuerte = caida / 100;
    s.alzaCostos.fuerte = caida / 200;
    s.caidas[sector].moderada = Math.min(s.caidas[sector].moderada, caida / 100);
    s.alzaCostos.moderada = Math.min(s.alzaCostos.moderada, caida / 200);
    return recomendar(ej.e, caida >= 30 ? "rojo" : caida >= 15 ? "ambar" : "verde", s);
  }, [base, sector, caida, ej]);

  const f = r.escenarios.fuerte;
  const m = f.mesesQueAguantaCaja;
  const fraccion = m === "∞" ? 1 : Math.min(1, m / HORIZONTE);
  const rec = r.recomendacion;
  const monto = rec.tipo === "credito" ? rec.monto : (rec.creditoAlternativo?.monto ?? 0);

  return (
    <div data-guia="simulador" className="rounded-3xl border border-white/10 bg-white p-5 text-tinta shadow-alza sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-display text-lg font-semibold">Pruébelo: ¿su caja aguanta la sequía?</div>
        <NivelBadge nivel={f.nivel} />
      </div>
      <div className="mt-3 flex flex-wrap gap-1.5" role="group" aria-label="Actividad de ejemplo">
        {EJEMPLOS.map((x) => (
          <button
            key={x.id}
            onClick={() => setSector(x.id)}
            aria-pressed={sector === x.id}
            className={cn(
              "rounded-full border px-3 py-1.5 text-sm font-medium transition",
              sector === x.id ? "border-andino bg-andino text-white" : "border-linea text-tinta-suave hover:border-andino/50",
            )}
          >
            {x.label}
          </button>
        ))}
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,130px)_1fr] items-center gap-5 sm:grid-cols-[minmax(0,160px)_1fr]">
        <div className="relative aspect-[5/6]">
          <Gota fraccion={fraccion} color={NIVEL_COLOR[f.nivel]} />
        </div>
        <div>
          <div className="text-sm text-tinta-suave">Con esta sequía, su caja aguanta</div>
          <div className="font-display text-[clamp(2rem,5vw,3rem)] font-bold leading-none text-tinta">{textoMeses(m)}</div>
          <div className="mt-3 grid grid-cols-2 gap-3 text-sm">
            <div>
              <div className="text-xs text-tinta-tenue">Le queda al mes</div>
              <div className={cn("font-semibold", f.flujoLibre < 0 ? "text-semaforo-rojo" : "text-semaforo-verde")}>
                <Soles valor={f.flujoLibre} />
              </div>
            </div>
            <div>
              <div className="text-xs text-tinta-tenue">{rec.tipo === "credito" ? "Crédito pagable" : rec.creditoAlternativo ? "Crédito puente" : "Crédito nuevo"}</div>
              <div className="font-semibold">{monto > 0 ? <Soles valor={monto} /> : <span className="text-semaforo-rojo">No conviene</span>}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4">
        <div className="flex items-center justify-between text-sm">
          <label htmlFor="caida-hero" className="font-medium text-tinta-suave">
            Caída de ventas por la sequía
          </label>
          <b className="tabular font-display text-tinta">−{caida} %</b>
        </div>
        <input
          id="caida-hero"
          type="range"
          className="rango"
          min={0}
          max={70}
          step={5}
          value={caida}
          style={{ ["--p" as string]: `${(caida / 70) * 100}%` }}
          onChange={(e) => setCaida(Number(e.target.value))}
        />
        <div className="flex justify-between text-[11px] text-tinta-tenue">
          <span>Sin sequía</span>
          <span>Sequía extrema</span>
        </div>
      </div>
      <p className="mt-3 text-xs text-tinta-tenue">MYPE de ejemplo, datos ficticios. Pruebe con sus propios números en la vista MYPE.</p>
    </div>
  );
}
