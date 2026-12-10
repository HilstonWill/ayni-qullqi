"use client";
import { useMemo } from "react";
import { Area, CartesianGrid, ComposedChart, Line, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { soles } from "@/lib/engine/format";
import { evolucionCaja } from "@/lib/engine/stress";
import { ESCENARIOS, type EntradaMype, type EscenarioId, type Recomendacion, type Supuestos } from "@/lib/engine/types";
import { ESCENARIO_LABEL, NIVEL_COLOR } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useAyni } from "@/store/useAyni";

// Cada escenario lleva el color de su severidad (paleta validada con dataviz/validate_palette).
const COLOR: Record<EscenarioId, string> = { normal: NIVEL_COLOR.verde, moderada: NIVEL_COLOR.ambar, fuerte: NIVEL_COLOR.rojo };
const CORTO: Record<EscenarioId, string> = { normal: "Normal", moderada: "Moderada", fuerte: "Fuerte" };

function ejeSoles(v: number): string {
  const a = Math.abs(v);
  const s = a >= 10000 ? `${Math.round(a / 1000)}K` : a.toLocaleString("en-US");
  return v < 0 ? `−${s}` : s;
}

/** Saldo de caja a 12 meses por escenario, con o sin el crédito sugerido. */
export function CashRunwayChart({
  entrada,
  supuestos,
  recomendacion,
  alto = 260,
  conControles = true,
}: {
  entrada: EntradaMype;
  supuestos: Supuestos;
  recomendacion: Recomendacion;
  alto?: number;
  conControles?: boolean;
}) {
  const foco = useAyni((s) => s.escenarioFoco);
  const setFoco = useAyni((s) => s.setEscenarioFoco);
  const conCreditoPref = useAyni((s) => s.conCredito);
  const setConCredito = useAyni((s) => s.setConCredito);
  const hayCredito = recomendacion.tipo === "credito" && recomendacion.monto > 0;
  const conCredito = hayCredito && conCreditoPref;

  const datos = useMemo(() => {
    const cuota = conCredito ? recomendacion.cuota : 0;
    const gracia = conCredito ? recomendacion.graciaMeses : 0;
    const desembolso = conCredito ? recomendacion.monto : 0;
    return evolucionCaja({ ...entrada, cajaDisponible: entrada.cajaDisponible + desembolso }, supuestos, 12, cuota, gracia);
  }, [entrada, supuestos, recomendacion, conCredito]);

  const ultimo = datos[datos.length - 1];
  const cruceFuerte = datos.find((d) => d.mes > 0 && d.fuerte < 0)?.mes;

  const EtiquetaFinal = (id: EscenarioId) =>
    function Etiqueta(p: { x?: number; y?: number; index?: number }) {
      if (p.index !== datos.length - 1 || p.x === undefined || p.y === undefined) return <g />;
      const opac = foco && foco !== id ? 0.35 : 1;
      return (
        <g opacity={opac}>
          <circle cx={p.x} cy={p.y} r={4.5} fill={COLOR[id]} stroke="#fff" strokeWidth={2} />
          <text x={p.x + 9} y={p.y + 4} fontSize={12} fontWeight={600} fill="#14201A" style={{ paintOrder: "stroke", stroke: "#fff", strokeWidth: 4 }}>
            {CORTO[id]} {ejeSoles(ultimo[id])}
          </text>
        </g>
      );
    };

  return (
    <div data-guia="grafico">
      {conControles && (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <div className="inline-flex rounded-lg border border-linea bg-white p-0.5 text-xs font-semibold" role="group" aria-label="Escenario">
            {[null, ...ESCENARIOS].map((id) => (
              <button
                key={id ?? "todos"}
                onClick={() => setFoco(id as EscenarioId | null)}
                aria-pressed={foco === id}
                className={cn(
                  "flex items-center gap-1.5 rounded-md px-2.5 py-1.5 transition",
                  foco === id ? "bg-tinta text-white" : "text-tinta-suave hover:bg-andino-wash",
                )}
              >
                {id && <span className="h-2 w-2 rounded-full" style={{ background: COLOR[id as EscenarioId] }} />}
                {id ? CORTO[id as EscenarioId] : "Todos"}
              </button>
            ))}
          </div>
          {hayCredito && (
            <label className="ml-auto inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-tinta-suave">
              <input type="checkbox" className="h-4 w-4 accent-andino" checked={conCreditoPref} onChange={(e) => setConCredito(e.target.checked)} />
              Incluir el crédito sugerido
            </label>
          )}
        </div>
      )}
      <div style={{ height: alto }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={datos} margin={{ top: 10, right: 104, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#EEF0EC" vertical={false} />
            <XAxis dataKey="mes" tickFormatter={(m) => (m === 0 ? "Hoy" : `M${m}`)} tick={{ fontSize: 12, fill: "#4A5650" }} axisLine={{ stroke: "#E3E6E1" }} tickLine={false} interval="preserveStartEnd" />
            <YAxis tickFormatter={ejeSoles} tick={{ fontSize: 12, fill: "#4A5650" }} width={48} axisLine={false} tickLine={false} />
            <Tooltip
              cursor={{ stroke: "#14201A", strokeWidth: 1, strokeOpacity: 0.25 }}
              content={({ active, payload, label }) =>
                active && payload?.length ? (
                  <div className="rounded-xl border border-linea bg-white p-3 text-xs shadow-alza">
                    <div className="mb-1.5 font-semibold text-tinta">{label === 0 ? "Hoy" : `Mes ${label}`}</div>
                    {ESCENARIOS.map((id) => {
                      const v = payload.find((p) => p.dataKey === id)?.value as number | undefined;
                      if (v === undefined) return null;
                      return (
                        <div key={id} className="flex items-center gap-2 py-0.5">
                          <span className="h-2 w-2 rounded-full" style={{ background: COLOR[id] }} />
                          <span className="flex-1 text-tinta-suave">{ESCENARIO_LABEL[id]}</span>
                          <b className={cn("tabular font-semibold", v < 0 ? "text-semaforo-rojo" : "text-tinta")}>{soles(v)}</b>
                        </div>
                      );
                    })}
                  </div>
                ) : null
              }
            />
            <ReferenceLine y={0} stroke="#14201A" strokeOpacity={0.45} strokeWidth={1} />
            {cruceFuerte && (!foco || foco === "fuerte") && (
              <ReferenceLine
                x={cruceFuerte}
                stroke={NIVEL_COLOR.rojo}
                strokeOpacity={0.6}
                label={{ value: `Caja en cero: mes ${cruceFuerte}`, position: "insideTopLeft", fontSize: 11, fill: "#B42318", fontWeight: 600 }}
              />
            )}
            {foco && (
              <Area type="monotone" dataKey={foco} stroke="none" fill={COLOR[foco]} fillOpacity={0.1} isAnimationActive={false} />
            )}
            {ESCENARIOS.map((id) => (
              <Line
                key={id}
                type="monotone"
                dataKey={id}
                name={ESCENARIO_LABEL[id]}
                stroke={COLOR[id]}
                strokeWidth={foco === id ? 3 : 2}
                strokeOpacity={foco && foco !== id ? 0.25 : 1}
                strokeLinecap="round"
                dot={false}
                activeDot={{ r: 5, stroke: "#fff", strokeWidth: 2 }}
                label={EtiquetaFinal(id)}
                isAnimationActive={false}
              />
            ))}
          </ComposedChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-tinta-suave" aria-label="Leyenda">
        {ESCENARIOS.map((id) => (
          <span key={id} className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded" style={{ background: COLOR[id] }} />
            {ESCENARIO_LABEL[id]}
          </span>
        ))}
        <span className="text-tinta-tenue">· {conCredito ? "Con el crédito sugerido" : "Sin crédito nuevo"}</span>
      </div>
    </div>
  );
}
