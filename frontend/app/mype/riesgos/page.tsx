"use client";
import { RIESGOS, soles, textoMeses, type Riesgo } from "@ayni/financial-engine";
import { RotateCcw } from "lucide-react";
import { useState } from "react";
import { Bar, BarChart, CartesianGrid, Cell, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { NivelBadge } from "@/components/Nivel";
import { CampoNumero } from "@/components/mype/CampoNumero";
import { CajaChart, ReglasList, ScenarioCards } from "@/components/mype/Resultados";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label, Select } from "@/components/ui/form";
import { useEvaluacionMype } from "@/lib/hooks";
import { ESCENARIO_COLOR, ESCENARIO_LABEL, RIESGO_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useMype } from "@/store/mype";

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

export default function RiesgosPage() {
  const ev = useEvaluacionMype();
  const riesgo = useMype((s) => s.riesgo);
  const setRiesgo = useMype((s) => s.setRiesgo);
  const setAjuste = useMype((s) => s.setAjuste);
  const limpiar = useMype((s) => s.limpiarAjustes);
  const caja = useMype((s) => s.entrada.cajaDisponible);
  const setEntrada = useMype((s) => s.setEntrada);
  const [esc, setEsc] = useState<"moderado" | "severo">("severo");

  if (!ev.escenarios) {
    return (
      <>
        <PageHeader vista="riesgos" titulo="Prueba de estrés" />
        <Card>
          <CardContent className="p-6 text-sm">Complete los cinco datos en «Mi perfil» para simular escenarios.</CardContent>
        </Card>
      </>
    );
  }
  const x = ev.escenarios[esc];
  const p = x.parametros;
  const flujoMensual = x.proyeccion.slice(1).map((pt) => ({ mes: `M${pt.mes}`, flujo: Math.round(pt.flujo - pt.perdida) }));

  return (
    <>
      <PageHeader
        vista="riesgos"
        titulo="Prueba de estrés"
        descripcion="Tres escenarios para el riesgo elegido. Mueva los controles: todo se recalcula al instante en este dispositivo. Los valores por defecto son supuestos editables, no pronósticos."
        acciones={
          <Button variant="outline" onClick={limpiar}>
            <RotateCcw /> Restaurar supuestos
          </Button>
        }
      />
      <div className="grid gap-5 lg:grid-cols-[360px_1fr]">
        <Card data-guia="controles">
          <CardHeader>
            <CardTitle>Parámetros</CardTitle>
            <CardDescription>El escenario normal no tiene shock.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4">
            <div className="grid gap-1">
              <Label htmlFor="riesgo">Riesgo</Label>
              <Select id="riesgo" value={riesgo} onChange={(e) => setRiesgo(e.target.value as Riesgo)}>
                {RIESGOS.map((r) => (
                  <option key={r} value={r}>
                    {RIESGO_LABEL[r]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="inline-flex rounded-lg bg-arena p-0.5" role="group" aria-label="Escenario a editar">
              {(["moderado", "severo"] as const).map((id) => (
                <button
                  key={id}
                  onClick={() => setEsc(id)}
                  aria-pressed={esc === id}
                  className={cn("flex-1 rounded-md px-3 py-2 text-sm font-semibold", esc === id ? "bg-white shadow-panel" : "text-tinta-suave")}
                >
                  <span className="mr-1.5 inline-block h-2 w-2 rounded-full" style={{ background: ESCENARIO_COLOR[id] }} />
                  {ESCENARIO_LABEL[id]}
                </button>
              ))}
            </div>
            <Deslizador label="Caída de ventas" valor={Math.round(p.caidaVentas * 100)} min={0} max={100} paso={1} formato={(v) => `${v} %`} onChange={(v) => setAjuste(esc, { caidaVentas: v / 100 })} />
            <Deslizador label="Alza de costos variables" valor={Math.round(p.alzaCostos * 100)} min={0} max={100} paso={1} formato={(v) => `${v} %`} onChange={(v) => setAjuste(esc, { alzaCostos: v / 100 })} />
            <Deslizador label="Días sin operar (por mes)" valor={p.diasInterrupcion} min={0} max={30} paso={1} formato={(v) => `${v} días`} onChange={(v) => setAjuste(esc, { diasInterrupcion: v })} />
            <Deslizador label="Duración del shock" valor={p.duracionMeses} min={1} max={24} paso={1} formato={(v) => `${v} meses`} onChange={(v) => setAjuste(esc, { duracionMeses: v })} />
            <Deslizador
              label="Pérdida extraordinaria (una vez)"
              valor={p.perdidaExtraordinaria}
              min={0}
              max={Math.max(20000, Math.ceil(p.perdidaExtraordinaria / 1000) * 1000)}
              paso={100}
              formato={(v) => soles(v)}
              onChange={(v) => setAjuste(esc, { perdidaExtraordinaria: v })}
            />
            <Deslizador label="Mes de la pérdida" valor={p.mesPerdida} min={0} max={12} paso={1} formato={(v) => (v === 0 ? "inmediata" : `mes ${v}`)} onChange={(v) => setAjuste(esc, { mesPerdida: v })} />
            <CampoNumero label="Caja disponible" prefijo="S/" valor={caja} onChange={(v) => setEntrada({ cajaDisponible: v })} permitirNoSe={false} deslizador max={50000} paso={100} />
          </CardContent>
        </Card>
        <div className="grid content-start gap-5">
          <ScenarioCards escenarios={ev.escenarios} />
          <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
            {[
              ["Flujo mensual", soles(x.flujoLibre)],
              ["Brecha de caja", soles(x.brecha)],
              ["Autonomía", x.autonomiaMeses === null ? "no se agota" : textoMeses(x.autonomiaMeses)],
              ["Caja en cero", x.primerMesAgotamiento === null ? "no ocurre" : x.primerMesAgotamiento === 0 ? "de inmediato" : `mes ${x.primerMesAgotamiento}`],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-linea bg-white p-3">
                <div className="text-xs text-tinta-suave">
                  {k} · {ESCENARIO_LABEL[esc]}
                </div>
                <div className="tabular font-display text-lg font-bold">{v}</div>
              </div>
            ))}
          </div>
          <div className="grid gap-5 xl:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Caja mensual</CardTitle>
              </CardHeader>
              <CardContent>
                <CajaChart escenarios={ev.escenarios} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex-row items-center justify-between">
                <CardTitle>Flujo mes a mes · {ESCENARIO_LABEL[esc]}</CardTitle>
                <NivelBadge nivel={x.nivel} />
              </CardHeader>
              <CardContent style={{ height: 290 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={flujoMensual}>
                    <CartesianGrid stroke="#EEF2F7" vertical={false} />
                    <XAxis dataKey="mes" tickLine={false} interval="preserveStartEnd" />
                    <YAxis width={56} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(v) => soles(Number(v))} />
                    <ReferenceLine y={0} stroke="#0F172A" strokeOpacity={0.4} />
                    <Bar dataKey="flujo" name="Flujo (incluye pérdida)">
                      {flujoMensual.map((f) => (
                        <Cell key={f.mes} fill={f.flujo < 0 ? "#B42318" : "#1D4ED8"} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
          <p className="text-xs text-tinta-tenue">
            La brecha es el dinero que faltaría para que la caja no quede en negativo. No es lo que usted puede pedir prestado. Cálculo en {ev.ms.toFixed(1)} ms.
          </p>
          <Card>
            <CardHeader>
              <CardTitle>Qué hacer</CardTitle>
            </CardHeader>
            <CardContent>
              <ReglasList reglas={ev.reglas} />
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
