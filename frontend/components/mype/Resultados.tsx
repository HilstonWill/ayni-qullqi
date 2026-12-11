"use client";
import {
  ESCENARIOS,
  pct,
  puntos,
  soles,
  textoMeses,
  type Diagnostico,
  type EscenarioId,
  type EstadoFactor,
  type RecomendacionFinanciera,
  type Regla,
  type ResultadoEscenario,
} from "@ayni/financial-engine";
import { AlertTriangle, CheckCircle2, CircleHelp, MinusCircle, OctagonAlert, ShieldCheck, ShieldX } from "lucide-react";
import { useMemo } from "react";
import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { NivelBadge } from "@/components/Nivel";
import { InfoTip } from "@/components/ui/info-tip";
import { DECISION_LABEL, ESCENARIO_COLOR, ESCENARIO_LABEL, NIVEL_COLOR } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useDemo } from "@/store/useDemo";

const ejeSoles = (v: number) => {
  const a = Math.abs(v);
  const s = a >= 10000 ? `${Math.round(a / 1000)}K` : Math.round(a).toLocaleString("es-PE");
  return v < 0 ? `−${s}` : s;
};

export function ScenarioCards({ escenarios, compacto = false }: { escenarios: Record<EscenarioId, ResultadoEscenario>; compacto?: boolean }) {
  const foco = useDemo((s) => s.escenarioFoco);
  const setFoco = useDemo((s) => s.setEscenarioFoco);
  return (
    <div className={cn("grid gap-2", !compacto && "md:grid-cols-3 md:gap-3")} data-guia="escenarios">
      {ESCENARIOS.map((id) => {
        const e = escenarios[id];
        return (
          <button
            key={id}
            type="button"
            onClick={() => setFoco(foco === id ? null : id)}
            aria-pressed={foco === id}
            className={cn(
              "rounded-xl border bg-white p-3 text-left shadow-panel transition hover:shadow-alza",
              foco === id ? "border-tinta ring-1 ring-tinta" : "border-linea",
            )}
            style={{ borderTopWidth: 4, borderTopColor: NIVEL_COLOR[e.nivel] }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="font-display font-bold">{ESCENARIO_LABEL[id]}</span>
              <NivelBadge nivel={e.nivel} />
            </div>
            <div className="mt-1 text-xs text-tinta-tenue">
              Ventas −{pct(e.parametros.caidaVentas)} · costos +{pct(e.parametros.alzaCostos)}
              {e.parametros.diasInterrupcion > 0 && ` · ${e.parametros.diasInterrupcion} días sin operar`}
              {id !== "normal" && ` · ${e.parametros.duracionMeses} meses`}
            </div>
            <dl className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-sm">
              <dt className="text-tinta-suave">Flujo del mes</dt>
              <dd className={cn("tabular text-right font-semibold", e.flujoLibre < 0 && "text-semaforo-rojo")}>{soles(e.flujoLibre)}</dd>
              <dt className="text-tinta-suave">Caja alcanza</dt>
              <dd className="tabular text-right font-semibold">{e.autonomiaMeses === null ? "no se agota" : textoMeses(e.autonomiaMeses)}</dd>
              <dt className="text-tinta-suave">Brecha de caja</dt>
              <dd className={cn("tabular text-right font-semibold", e.brecha > 0 && "text-semaforo-rojo")}>{soles(e.brecha)}</dd>
              {!compacto && (
                <>
                  <dt className="text-tinta-suave">Cuota nueva máx.</dt>
                  <dd className="tabular text-right font-semibold">{soles(e.capacidadNuevaCuota)}</dd>
                </>
              )}
            </dl>
            {!compacto && <p className="mt-2 text-xs text-tinta-suave">{e.explicacion}</p>}
          </button>
        );
      })}
    </div>
  );
}

/** Saldo de caja mes a mes por escenario (incluye la pérdida extraordinaria en su mes). */
export function CajaChart({ escenarios, alto = 260 }: { escenarios: Record<EscenarioId, ResultadoEscenario>; alto?: number }) {
  const foco = useDemo((s) => s.escenarioFoco);
  const datos = useMemo(() => {
    const n = Math.max(...ESCENARIOS.map((id) => escenarios[id].proyeccion.length));
    return Array.from({ length: n }, (_, mes) => ({
      mes,
      ...Object.fromEntries(ESCENARIOS.map((id) => [id, escenarios[id].proyeccion[mes]?.saldo ?? null])),
    }));
  }, [escenarios]);
  const cruce = escenarios.severo.primerMesAgotamiento;
  return (
    <div data-guia="grafico">
      <div style={{ height: alto }}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={datos} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="#EEF2F7" vertical={false} />
            <XAxis dataKey="mes" tickFormatter={(m: number) => (m === 0 ? "Hoy" : `M${m}`)} tick={{ fontSize: 12, fill: "#475569" }} tickLine={false} axisLine={{ stroke: "#E2E8F0" }} />
            <YAxis tickFormatter={ejeSoles} tick={{ fontSize: 12, fill: "#475569" }} width={52} axisLine={false} tickLine={false} />
            <Tooltip
              formatter={(v, k) => [soles(Number(v)), ESCENARIO_LABEL[k as EscenarioId]]}
              labelFormatter={(m) => (Number(m) === 0 ? "Hoy (tras pérdida inicial)" : `Mes ${m}`)}
            />
            <ReferenceLine y={0} stroke="#0F172A" strokeOpacity={0.45} />
            {cruce !== null && (!foco || foco === "severo") && (
              <ReferenceLine x={cruce} stroke={NIVEL_COLOR.rojo} strokeDasharray="4 3" label={{ value: `Caja en cero: mes ${cruce}`, position: "insideTopLeft", fontSize: 11, fill: "#B42318" }} />
            )}
            {ESCENARIOS.map((id) => (
              <Line
                key={id}
                dataKey={id}
                type="monotone"
                stroke={ESCENARIO_COLOR[id]}
                strokeWidth={foco === id ? 3 : 2}
                strokeOpacity={foco && foco !== id ? 0.25 : 1}
                dot={false}
                isAnimationActive={false}
              />
            ))}
          </LineChart>
        </ResponsiveContainer>
      </div>
      <div className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-tinta-suave">
        {ESCENARIOS.map((id) => (
          <span key={id} className="inline-flex items-center gap-1.5">
            <span className="h-0.5 w-4 rounded" style={{ background: ESCENARIO_COLOR[id] }} />
            {ESCENARIO_LABEL[id]}
          </span>
        ))}
        <span className="text-tinta-tenue">· Fuente: sus datos declarados + supuestos del escenario. No es un pronóstico.</span>
      </div>
    </div>
  );
}

const ICONO_FACTOR: Record<EstadoFactor, React.ReactNode> = {
  ok: <CheckCircle2 className="h-5 w-5 text-semaforo-verde" aria-label="Bien" />,
  alerta: <AlertTriangle className="h-5 w-5 text-semaforo-ambar" aria-label="Atención" />,
  critico: <OctagonAlert className="h-5 w-5 text-semaforo-rojo" aria-label="Crítico" />,
  desconocido: <CircleHelp className="h-5 w-5 text-tinta-tenue" aria-label="Sin dato" />,
  no_aplica: <MinusCircle className="h-5 w-5 text-tinta-tenue" aria-label="No aplica" />,
};

export function DiagnosticoPanel({ d, compacto = false }: { d: Diagnostico; compacto?: boolean }) {
  if (d.estado === "incompleto") {
    return (
      <div className="rounded-xl border border-dashed border-linea bg-arena p-4 text-sm" data-guia="diagnostico">
        <NivelBadge nivel={null} texto="Diagnóstico incompleto" />
        <p className="mt-2 text-tinta-suave">{d.resumen}</p>
        <p className="mt-1 text-xs text-tinta-tenue">Faltan: {d.faltantes.join(", ")}. Un dato desconocido no se reemplaza por cero.</p>
      </div>
    );
  }
  return (
    <div className="grid gap-3" data-guia="diagnostico">
      <div className="flex flex-wrap items-center gap-2">
        <NivelBadge nivel={d.nivel} texto={`Semáforo ${d.nivel === "verde" ? "verde" : d.nivel === "ambar" ? "ámbar" : "rojo"}`} />
        <span className="text-sm text-tinta-suave">{d.resumen}</span>
      </div>
      <ul className={cn("grid gap-2", !compacto && "sm:grid-cols-2")}>
        {d.factores.map((f) => (
          <li key={f.id} className="flex gap-2.5 rounded-xl border border-linea bg-white p-3">
            {ICONO_FACTOR[f.estado]}
            <div className="min-w-0">
              <div className="flex flex-wrap items-baseline gap-x-2">
                <span className="font-semibold">{f.titulo}</span>
                <span className="tabular text-sm text-tinta-suave">{f.valor}</span>
              </div>
              {!compacto && <p className="text-xs text-tinta-suave">{f.explicacion}</p>}
            </div>
          </li>
        ))}
      </ul>
      {!compacto && d.indicadores && (
        <p className="text-xs text-tinta-tenue">
          Margen de caja {puntos(d.indicadores.margenCajaPct)} · servicio de deuda {puntos(d.indicadores.ratioServicioDeudaPct)} de las ventas. No es un
          scoring bancario oficial.
        </p>
      )}
    </div>
  );
}

export function FinanciamientoCard({ f, conSupuestos = true }: { f: RecomendacionFinanciera; conSupuestos?: boolean }) {
  const ok = f.decision === "credito_sugerido";
  return (
    <div
      data-guia="recomendacion"
      className={cn("rounded-xl border-2 bg-white p-4", ok ? "border-semaforo-verde" : f.nivel === "rojo" ? "border-semaforo-rojo" : "border-semaforo-ambar")}
    >
      <div className="flex items-center gap-3">
        {ok ? <ShieldCheck className="h-10 w-10 shrink-0 text-semaforo-verde" /> : <ShieldX className={cn("h-10 w-10 shrink-0", f.nivel === "rojo" ? "text-semaforo-rojo" : "text-semaforo-ambar")} />}
        <div>
          <div className="font-display text-2xl font-bold leading-tight">
            {ok ? `Puede pedir hasta ${soles(f.monto)}` : f.decision === "no_recomendado" ? "Hoy no conviene pedir" : f.decision === "fortalecimiento" ? "Primero fortalezca su caja" : "Faltan datos"}
          </div>
          <div className="text-sm text-tinta-suave">{DECISION_LABEL[f.decision]}</div>
        </div>
      </div>
      <details className="mt-3 text-[15px]">
        <summary className="cursor-pointer font-semibold text-andino">Por qué</summary>
        <p className="mt-2 leading-relaxed">{f.textoSimple}</p>
      </details>
      {ok && (
        <dl className="mt-3 grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
          {[
            ["Monto", soles(f.monto)],
            ["Plazo", `${f.plazoMeses} meses`],
            ["Gracia", `${f.graciaMeses} meses`],
            ["Cuota", soles(f.cuota)],
          ].map(([k, v]) => (
            <div key={k} className="rounded-lg bg-andino-wash p-2">
              <dt className="text-xs text-tinta-suave">{k}</dt>
              <dd className="tabular font-bold">{v}</dd>
            </div>
          ))}
        </dl>
      )}
      {f.verificaciones.length > 0 && (
        <ul className="mt-3 hidden gap-1 text-xs sm:grid">
          {f.verificaciones.map((v) => (
            <li key={v.id} className="flex items-center gap-1.5">
              {v.ok ? <CheckCircle2 className="h-3.5 w-3.5 text-semaforo-verde" /> : <OctagonAlert className="h-3.5 w-3.5 text-semaforo-rojo" />}
              {v.detalle}
            </li>
          ))}
        </ul>
      )}
      {conSupuestos && f.supuestos.length > 0 && (
        <details className="mt-3 text-xs text-tinta-suave">
          <summary className="cursor-pointer font-semibold">Supuestos de este cálculo</summary>
          <ul className="mt-1 list-disc pl-4">
            {f.supuestos.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </details>
      )}
      <p className="mt-2 text-[11px] text-tinta-tenue">Simulación orientativa. No es oferta ni aprobación de crédito.</p>
    </div>
  );
}

export function ReglasList({ reglas, max }: { reglas: Regla[]; max?: number }) {
  const lista = max ? reglas.slice(0, max) : reglas;
  if (!lista.length) return <p className="text-sm text-tinta-suave">Sin recomendaciones adicionales.</p>;
  return (
    <ol className="grid gap-2" data-guia="reglas">
      {lista.map((r) => (
        <li key={r.id} className="rounded-2xl border border-linea bg-white p-4">
          <div className="flex items-start gap-3">
            <span
              className={cn(
                "mt-1 h-3 w-3 shrink-0 rounded-full",
                r.prioridad === 1 ? "bg-semaforo-rojo" : r.prioridad === 2 ? "bg-semaforo-ambar" : "bg-andino",
              )}
              title={r.prioridad === 1 ? "Urgente" : r.prioridad === 2 ? "Importante" : "Recomendado"}
            />
            <div className="min-w-0 flex-1">
              <div className="text-[17px] font-bold leading-snug">{r.titulo}</div>
              {r.pasos[0] && <p className="mt-1 text-[15px] text-tinta">{r.pasos[0]}</p>}
              {(r.pasos.length > 1 || r.justificacion) && (
                <details className="mt-2 text-sm">
                  <summary className="cursor-pointer font-semibold text-andino">Ver pasos</summary>
                  <p className="mt-2 text-tinta-suave">{r.justificacion}</p>
                  <ul className="mt-1 list-disc pl-5">
                    {r.pasos.slice(1).map((p) => (
                      <li key={p}>{p}</li>
                    ))}
                  </ul>
                </details>
              )}
            </div>
          </div>
        </li>
      ))}
    </ol>
  );
}
