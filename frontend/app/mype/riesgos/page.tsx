"use client";
import { soles, textoMeses, type Riesgo } from "@ayni/financial-engine";
import {
  CloudRain,
  Fuel,
  HeartPulse,
  Mountain,
  PackageX,
  Plane,
  RotateCcw,
  ShieldAlert,
  Snowflake,
  Store,
  Sun,
  TrendingDown,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { CheckCircle2, XCircle } from "lucide-react";
import { useState } from "react";
import { Escuchar } from "@/components/mype/Escuchar";
import { CampoNumero } from "@/components/mype/CampoNumero";
import { CajaChart, ReglasList, ScenarioCards } from "@/components/mype/Resultados";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useEvaluacionMype } from "@/lib/hooks";
import { ESCENARIO_LABEL, RIESGO_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useMype } from "@/store/mype";

/** Riesgos frecuentes primero, con íconos; el resto en «Otros riesgos». */
const FRECUENTES: Array<[Riesgo, LucideIcon]> = [
  ["el_nino", Sun],
  ["sequia", Sun],
  ["alza_combustible", Fuel],
  ["falta_proveedor", PackageX],
  ["caida_turismo", Plane],
  ["caida_ventas", TrendingDown],
  ["helada", Snowflake],
  ["problema_familiar", HeartPulse],
  ["robo", ShieldAlert],
  ["extorsion", ShieldAlert],
];
const OTROS: Array<[Riesgo, LucideIcon]> = [
  ["inundacion", CloudRain],
  ["deslizamiento", Mountain],
  ["incremento_costos", Wallet],
  ["perdida_inventario", PackageX],
  ["cierre_temporal", Store],
  ["sobreendeudamiento", Wallet],
  ["crisis_economica", TrendingDown],
];

function Deslizador({ label, valor, min, max, paso, formato, onChange }: { label: string; valor: number; min: number; max: number; paso: number; formato: (v: number) => string; onChange: (v: number) => void }) {
  return (
    <label className="grid gap-1 text-sm">
      <span className="flex justify-between font-medium text-tinta-suave">
        {label}
        <b className="tabular text-tinta">{formato(valor)}</b>
      </span>
      <input
        type="range"
        className="rango"
        min={min}
        max={max}
        step={paso}
        value={valor}
        style={{ ["--p" as string]: `${((valor - min) / (max - min)) * 100}%` }}
        onChange={(e) => onChange(Number(e.target.value))}
      />
    </label>
  );
}

function BotonRiesgo({ r, I, activo, onClick }: { r: Riesgo; I: LucideIcon; activo: boolean; onClick: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={activo}
      className={cn(
        "flex min-h-24 flex-col items-center justify-center gap-2 rounded-2xl border-2 px-2 py-3 text-center text-[14px] font-semibold leading-tight transition",
        activo ? "border-andino bg-andino text-white shadow-lg" : "border-linea bg-white hover:border-andino/50",
      )}
    >
      <I className="h-8 w-8 shrink-0" />
      {RIESGO_LABEL[r]}
    </button>
  );
}

export default function RiesgosPage() {
  const ev = useEvaluacionMype();
  const riesgo = useMype((s) => s.riesgo);
  const setRiesgo = useMype((s) => s.setRiesgo);
  const setAjuste = useMype((s) => s.setAjuste);
  const limpiar = useMype((s) => s.limpiarAjustes);
  const ajustes = useMype((s) => s.ajustes);
  const caja = useMype((s) => s.entrada.cajaDisponible);
  const setEntrada = useMype((s) => s.setEntrada);
  const [esc, setEsc] = useState<"moderado" | "severo">("severo");
  const [verOtros, setVerOtros] = useState(OTROS.some(([r]) => r === riesgo));

  if (!ev.escenarios) {
    return (
      <>
        <PageHeader escena="andes" vista="riesgos" titulo="¿Y si pasa algo?" />
        <Card>
          <CardContent className="p-6">Primero complete sus 5 datos en «Mis datos».</CardContent>
        </Card>
      </>
    );
  }
  const x = ev.escenarios[esc];
  const p = x.parametros;
  const sev = ev.escenarios.severo;
  const mod = ev.escenarios.moderado;
  const editado = Object.keys(ajustes).length > 0;
  const frase = (e: typeof sev) =>
    e.brecha > 0
      ? `le faltarían ${soles(e.brecha)}; su dinero alcanza para ${textoMeses(e.autonomiaMeses)}.`
      : e.flujoLibre >= 0
        ? `aguanta; cada mes le quedarían ${soles(e.flujoLibre)}.`
        : `pierde ${soles(-e.flujoLibre)} al mes, pero su ahorro cubre el periodo.`;

  return (
    <>
      <PageHeader escena="andes" vista="riesgos" titulo="¿Y si pasa algo?" descripcion="Toque lo que le preocupa." />

      <section className="grid gap-3" data-guia="riesgos">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
          {FRECUENTES.map(([r, I]) => (
            <BotonRiesgo key={r} r={r} I={I} activo={riesgo === r} onClick={() => setRiesgo(r)} />
          ))}
          {verOtros && OTROS.map(([r, I]) => <BotonRiesgo key={r} r={r} I={I} activo={riesgo === r} onClick={() => setRiesgo(r)} />)}
        </div>
        {!verOtros && (
          <button className="w-fit text-sm font-semibold text-andino underline" onClick={() => setVerOtros(true)}>
            Ver más problemas
          </button>
        )}
      </section>

      <section
        className={cn("mt-6 rounded-3xl p-6", sev.brecha > 0 ? "bg-[#FBEAE8]" : "bg-[#E7F4EC]")}
        aria-live="polite"
        data-guia="resultado"
      >
        <div className="flex items-start gap-4">
          {sev.brecha > 0 ? (
            <XCircle className="h-14 w-14 shrink-0 text-semaforo-rojo" strokeWidth={2.2} />
          ) : (
            <CheckCircle2 className="h-14 w-14 shrink-0 text-semaforo-verde" strokeWidth={2.2} />
          )}
          <div className="min-w-0 flex-1">
            <div className="text-sm font-semibold text-tinta-suave">Si llega fuerte: {RIESGO_LABEL[riesgo]}</div>
            <h2 className={cn("font-display text-3xl font-bold leading-tight", sev.brecha > 0 ? "text-semaforo-rojo" : "text-semaforo-verde")}>
              {sev.brecha > 0 ? `Le faltarían ${soles(sev.brecha)}` : "Su negocio aguanta"}
            </h2>
            <p className="mt-1 text-lg text-tinta">
              {sev.brecha > 0
                ? `Su dinero alcanza para ${textoMeses(sev.autonomiaMeses)}.`
                : sev.flujoLibre >= 0
                  ? `Cada mes le quedarían ${soles(sev.flujoLibre)}.`
                  : "Pierde algo cada mes, pero su ahorro alcanza."}
            </p>
          </div>
        </div>
        <Escuchar
          claro
          className="mt-4"
          texto={`Si llega ${RIESGO_LABEL[riesgo]} fuerte, ${frase(sev)} Si pasa un poco, ${frase(mod)}`}
        />
        <details className="mt-4 rounded-2xl bg-white/70 p-4">
          <summary className="cursor-pointer font-semibold">Ver detalle</summary>
          <p className="mt-2 text-[15px]">
            <b>Si pasa un poco:</b> {frase(mod)}
          </p>
          <div className="mt-3">
            <ScenarioCards escenarios={ev.escenarios} />
          </div>
          <div className="mt-3">
            <CajaChart escenarios={ev.escenarios} />
          </div>
        </details>
      </section>

      <section className="mt-6">
        <h2 className="mb-3 font-display text-xl font-bold">Qué hacer</h2>
        <ReglasList reglas={ev.reglas} max={2} />
      </section>

      <details className="mt-6 rounded-2xl border border-linea bg-white p-5" data-guia="controles" open={editado}>
        <summary className="cursor-pointer font-display text-lg font-bold">Cambiar los números</summary>
        <p className="mt-1 text-sm text-tinta-suave">Los valores por defecto son supuestos de ejemplo, no pronósticos. Cámbielos si conoce mejor su caso.</p>
        <div className="mt-4 grid gap-5 md:grid-cols-2">
          <div className="grid content-start gap-4">
            <div className="inline-flex rounded-lg bg-arena p-0.5" role="group" aria-label="Escenario a editar">
              {(["moderado", "severo"] as const).map((id) => (
                <button
                  key={id}
                  onClick={() => setEsc(id)}
                  aria-pressed={esc === id}
                  className={cn("flex-1 rounded-md px-3 py-2 text-sm font-semibold", esc === id ? "bg-white shadow-panel" : "text-tinta-suave")}
                >
                  {id === "moderado" ? "Si pasa un poco" : "Si pasa fuerte"}
                </button>
              ))}
            </div>
            <Deslizador label="Cuánto bajan sus ventas" valor={Math.round(p.caidaVentas * 100)} min={0} max={100} paso={1} formato={(v) => `${v} %`} onChange={(v) => setAjuste(esc, { caidaVentas: v / 100 })} />
            <Deslizador label="Cuánto suben sus costos" valor={Math.round(p.alzaCostos * 100)} min={0} max={100} paso={1} formato={(v) => `${v} %`} onChange={(v) => setAjuste(esc, { alzaCostos: v / 100 })} />
            <Deslizador label="Días sin trabajar al mes" valor={p.diasInterrupcion} min={0} max={30} paso={1} formato={(v) => `${v} días`} onChange={(v) => setAjuste(esc, { diasInterrupcion: v })} />
          </div>
          <div className="grid content-start gap-4">
            <Deslizador label="Cuántos meses dura" valor={p.duracionMeses} min={1} max={24} paso={1} formato={(v) => `${v} meses`} onChange={(v) => setAjuste(esc, { duracionMeses: v })} />
            <Deslizador
              label="Pérdida de una sola vez (mercadería, equipo)"
              valor={p.perdidaExtraordinaria}
              min={0}
              max={Math.max(20000, Math.ceil(p.perdidaExtraordinaria / 1000) * 1000)}
              paso={100}
              formato={(v) => soles(v)}
              onChange={(v) => setAjuste(esc, { perdidaExtraordinaria: v })}
            />
            <CampoNumero label="Dinero que tiene guardado hoy" prefijo="S/" valor={caja} onChange={(v) => setEntrada({ cajaDisponible: v })} permitirNoSe={false} />
            <Button variant="outline" onClick={limpiar} disabled={!editado} className="w-fit">
              <RotateCcw /> Volver a los valores de ejemplo
            </Button>
          </div>
        </div>
        <p className="mt-3 text-xs text-tinta-tenue">
          Mostrando «{ESCENARIO_LABEL[esc]}»: flujo {soles(x.flujoLibre)} · brecha {soles(x.brecha)}. Calculado en {ev.ms.toFixed(1)} ms en su equipo.
        </p>
      </details>
    </>
  );
}
