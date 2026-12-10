"use client";
import { Building2, HandCoins, MapPin, Pause, Percent, Play, Users, X } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { Kpi } from "@/components/Kpi";
import { DistrictMap } from "@/components/map/DistrictMap";
import { Legend } from "@/components/map/Legend";
import { NivelBadge } from "@/components/Nivel";
import { contarNiveles, type Alerta } from "@/lib/alerts/rules";
import { soles } from "@/lib/engine/format";
import type { Nivel } from "@/lib/engine/types";
import { useIndicadores } from "@/lib/indicadores";
import { MES_LABEL, MESES, NIVEL_COLOR, type Mes } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useAyni } from "@/store/useAyni";
import { useDatos } from "@/store/useDatos";

/** Animación de 3 pasos: noviembre → diciembre → enero. */
export function useSimularSequia() {
  const setMes = useAyni((s) => s.setMes);
  const [simulando, setSimulando] = useState(false);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const detener = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
    setSimulando(false);
  };
  const simular = (pasoMs = 1300) => {
    detener();
    setSimulando(true);
    setMes("nov");
    timers.current.push(setTimeout(() => setMes("dic"), pasoMs));
    timers.current.push(setTimeout(() => setMes("ene"), pasoMs * 2));
    timers.current.push(setTimeout(() => setSimulando(false), pasoMs * 2 + 200));
  };
  useEffect(() => () => timers.current.forEach(clearTimeout), []);
  return { simular, simulando, detener };
}

export function SelectorMes() {
  const mes = useAyni((s) => s.mes);
  const setMes = useAyni((s) => s.setMes);
  return (
    <div className="inline-flex rounded-lg border border-linea bg-white p-0.5 shadow-panel" role="group" aria-label="Mes de alerta">
      {MESES.map((m: Mes) => (
        <button
          key={m}
          onClick={() => setMes(m)}
          aria-pressed={mes === m}
          className={cn("rounded-md px-3 py-1.5 text-sm font-semibold transition", mes === m ? "bg-andino text-white" : "text-tinta-suave hover:bg-andino-wash")}
        >
          {MES_LABEL[m].split(" ")[0]}
        </button>
      ))}
    </div>
  );
}

/** Línea de tiempo con botón de reproducción: el avance de la sequía mes a mes. */
function LineaTiempo({ alertas }: { alertas: Alerta[] }) {
  const mes = useAyni((s) => s.mes);
  const setMes = useAyni((s) => s.setMes);
  const { simular, simulando, detener } = useSimularSequia();
  const idx = MESES.indexOf(mes);
  return (
    <div data-guia="tiempo" className="flex items-center gap-4">
      <button
        onClick={() => (simulando ? detener() : simular())}
        aria-label={simulando ? "Detener simulación" : "Simular avance de la sequía"}
        title="Simular avance de la sequía"
        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-terracota text-white shadow-alza transition hover:bg-terracota-dark"
      >
        {simulando ? <Pause className="h-5 w-5" /> : <Play className="ml-0.5 h-5 w-5" />}
      </button>
      <div className="relative flex flex-1 items-start justify-between">
        <div className="absolute left-[8%] right-[8%] top-[9px] h-[3px] rounded-full bg-linea" />
        <div
          className="absolute left-[8%] top-[9px] h-[3px] rounded-full bg-terracota transition-all duration-700"
          style={{ width: `${(idx / (MESES.length - 1)) * 84}%` }}
        />
        {MESES.map((m, i) => {
          const c = contarNiveles(alertas, m);
          return (
            <button key={m} onClick={() => setMes(m)} className="relative z-10 flex w-[16%] min-w-[84px] flex-col items-center gap-1 text-center">
              <span
                className={cn(
                  "h-[21px] w-[21px] rounded-full border-[3px] transition-all",
                  i <= idx ? "border-terracota bg-white" : "border-linea bg-white",
                  i === idx && "scale-125 bg-terracota",
                )}
              />
              <span className={cn("text-sm font-semibold", i === idx ? "text-tinta" : "text-tinta-tenue")}>{MES_LABEL[m]}</span>
              <span className="tabular text-xs text-tinta-tenue">{c.rojo + c.ambar} en alerta</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Ranking de provincias: parte de sus distritos en rojo y ámbar (barras horizontales 100 %). */
function RankingProvincias({ alertas, foco, onFoco }: { alertas: Alerta[]; foco: string | null; onFoco: (p: string | null) => void }) {
  const mes = useAyni((s) => s.mes);
  const filas = useMemo(() => {
    const m = new Map<string, Record<Nivel, number>>();
    for (const a of alertas) {
      const c = m.get(a.provincia) ?? { verde: 0, ambar: 0, rojo: 0 };
      c[a[`nivel_${mes}`]]++;
      m.set(a.provincia, c);
    }
    return [...m.entries()]
      .map(([p, c]) => ({ p, c, n: c.verde + c.ambar + c.rojo }))
      .sort((a, b) => b.c.rojo / b.n - a.c.rojo / a.n || b.c.ambar / b.n - a.c.ambar / a.n);
  }, [alertas, mes]);
  return (
    <div data-guia="provincias" className="rounded-2xl border border-linea bg-white p-5 shadow-panel">
      <div className="flex items-baseline justify-between gap-2">
        <h3 className="font-display text-lg font-bold text-tinta">{filas[0]?.p} encabeza la alerta roja</h3>
        {foco && (
          <button onClick={() => onFoco(null)} className="text-sm font-medium text-andino-dark hover:underline">
            Ver todas
          </button>
        )}
      </div>
      <p className="text-sm text-tinta-suave">Distritos de cada provincia por nivel de alerta · {MES_LABEL[mes]}</p>
      <ul className="mt-4 space-y-1.5">
        {filas.map(({ p, c, n }) => (
          <li key={p}>
            <button
              onClick={() => onFoco(foco === p ? null : p)}
              aria-pressed={foco === p}
              className={cn(
                "grid w-full grid-cols-[104px_minmax(0,1fr)_44px] items-center gap-3 rounded-lg px-1.5 py-1 text-left text-sm transition hover:bg-andino-wash",
                foco === p && "bg-andino-light",
                foco && foco !== p && "opacity-45",
              )}
            >
              <span className="truncate font-medium text-tinta">{p}</span>
              <span className="flex h-3.5 gap-[2px] overflow-hidden rounded">
                {(["rojo", "ambar", "verde"] as Nivel[]).map((k) =>
                  c[k] ? <span key={k} className="h-full transition-all duration-700" style={{ width: `${(c[k] / n) * 100}%`, background: NIVEL_COLOR[k] }} /> : null,
                )}
              </span>
              <span className="tabular text-right text-xs text-tinta-suave">{Math.round(((c.rojo + c.ambar) / n) * 100)} %</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ficha del distrito elegido en el mapa. */
function FichaDistrito({ ubigeo, onCerrar }: { ubigeo: string | null; onCerrar: () => void }) {
  const alertas = useDatos((s) => s.alertas);
  const mes = useAyni((s) => s.mes);
  const estados = useAyni((s) => s.estados);
  const ind = useIndicadores();
  const a = alertas.find((x) => x.ubigeo === ubigeo);
  if (!a) {
    return (
      <div data-guia="distrito" className="flex h-full flex-col items-center justify-center rounded-2xl border border-dashed border-linea bg-andino-wash/50 p-6 text-center">
        <MapPin className="h-8 w-8 text-andino" />
        <div className="mt-3 font-display font-semibold text-tinta">Elija un distrito en el mapa</div>
        <p className="mt-1 text-sm text-tinta-suave">Verá su alerta mes a mes y las MYPE de la cartera en ese distrito.</p>
      </div>
    );
  }
  const mypes = ind.cartera.filter((c) => c.ubigeo === a.ubigeo);
  return (
    <div data-guia="distrito" className="animate-aparecer rounded-2xl border border-linea bg-white p-5 shadow-panel">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-sm text-tinta-tenue">
            {a.provincia} · ubigeo {a.ubigeo}
          </div>
          <div className="font-display text-2xl font-bold text-tinta">{a.distrito}</div>
        </div>
        <button onClick={onCerrar} aria-label="Cerrar ficha" className="rounded-md p-1 text-tinta-tenue hover:bg-andino-wash">
          <X className="h-4 w-4" />
        </button>
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {MESES.map((m) => (
          <div key={m} className={cn("rounded-xl border p-2.5 text-center", m === mes ? "border-andino bg-andino-wash" : "border-linea")}>
            <div className="text-xs text-tinta-tenue">{MES_LABEL[m].split(" ")[0]}</div>
            <div className="mt-1 flex justify-center">
              <NivelBadge nivel={a[`nivel_${m}`]} />
            </div>
          </div>
        ))}
      </div>
      <div className="mt-4 text-sm font-semibold text-tinta">MYPE de la cartera aquí ({mypes.length})</div>
      {mypes.length ? (
        <ul className="mt-2 divide-y divide-linea">
          {mypes.map((c) => (
            <li key={c.id} className="flex items-center justify-between gap-2 py-2 text-sm">
              <span className="truncate text-tinta">{c.nombre}</span>
              {estados[c.id] ? (
                <span className="whitespace-nowrap text-xs font-semibold text-semaforo-verde">
                  {estados[c.id].tipo === "preaprobado" ? `Respaldo ${soles(estados[c.id].monto)}` : "Reprogramación"}
                </span>
              ) : (
                <NivelBadge nivel={c.recomendacion.nivelGlobal} />
              )}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-1 text-sm text-tinta-tenue">No hay clientes de la cartera demo en este distrito.</p>
      )}
      <p className="mt-3 text-xs text-tinta-tenue">{a.fuente}</p>
    </div>
  );
}

export function EstadoDashboard({ altoMapa = 560, compacto = false }: { altoMapa?: number; compacto?: boolean }) {
  const mes = useAyni((s) => s.mes);
  const ubigeoMype = useAyni((s) => s.ubigeoMype);
  const mypeCargada = useAyni((s) => s.mypeCargada);
  const alertas = useDatos((s) => s.alertas);
  const ind = useIndicadores();
  const [mosaicos, setMosaicos] = useState(true);
  const [seleccionado, setSeleccionado] = useState<string | null>(null);
  const [provinciaFoco, setProvinciaFoco] = useState<string | null>(null);
  const conteo = contarNiveles(alertas, mes);
  const enRiesgo = ind.enRiesgo.length || 1;

  return (
    <div className="space-y-5">
      <div data-guia="kpis" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="MYPE en riesgo" valor={ind.enRiesgo.length} tono="rojo" icono={<Users />} tip="Clientes de la cartera demo en distritos con alerta ámbar o roja." pie={`de ${ind.cartera.length} en la cartera demo`} />
        <Kpi label="MYPE con respaldo" valor={ind.conRespaldo} tono="verde" icono={<HandCoins />} tip="Preaprobación simulada o reprogramación propuesta." pie="Preaprobadas o reprogramadas" />
        <Kpi
          label="Cobertura"
          valor={ind.cobertura * 100}
          sufijo=" %"
          icono={<Percent />}
          progreso={ind.cobertura}
          tip="MYPE en riesgo que ya tienen respaldo ÷ MYPE en riesgo."
          pie={`${Math.round(ind.cobertura * enRiesgo)} de ${ind.enRiesgo.length} en riesgo`}
        />
        <Kpi
          label="Garantía estatal movilizada"
          valor={ind.garantiaMovilizada}
          tipo="soles"
          tono="acento"
          icono={<Building2 />}
          pie="DU 015-2026 · hasta 95 % en agro"
          tip="Σ monto preaprobado × cobertura de la garantía DU 015-2026 (95 % agro; otros sectores: supuesto)."
        />
      </div>

      <div className="rounded-2xl border border-linea bg-white p-4 shadow-panel sm:p-5">
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)] lg:items-center">
          <div>
            <h2 className="font-display text-xl font-bold leading-tight text-tinta">
              {conteo.rojo + conteo.ambar} de {alertas.length} distritos en alerta de sequía
            </h2>
            <p className="mt-1 text-sm text-tinta-suave">
              {MES_LABEL[mes]} · Datos de demostración basados en el escenario CENEPRED (95 de 116 distritos en riesgo alto o muy alto).
            </p>
          </div>
          <LineaTiempo alertas={alertas} />
        </div>
        <div className={cn("mt-5 grid gap-5", !compacto && "lg:grid-cols-[minmax(0,1fr)_340px]")}>
          <div>
            <DistrictMap
              mes={mes}
              alertas={alertas}
              conteos={ind.conteos}
              alto={altoMapa}
              conMosaicos={mosaicos}
              resaltar={mypeCargada ? ubigeoMype : undefined}
              seleccionado={seleccionado}
              provinciaFoco={provinciaFoco}
              onSeleccionar={setSeleccionado}
            />
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
              <Legend conteo={conteo} />
              <label className="flex items-center gap-2 text-xs text-tinta-tenue">
                <input type="checkbox" className="accent-andino" checked={!mosaicos} onChange={(e) => setMosaicos(!e.target.checked)} />
                Fondo liso (sin internet)
              </label>
            </div>
          </div>
          {!compacto && <FichaDistrito ubigeo={seleccionado} onCerrar={() => setSeleccionado(null)} />}
        </div>
      </div>

      {!compacto && <RankingProvincias alertas={alertas} foco={provinciaFoco} onFoco={setProvinciaFoco} />}
    </div>
  );
}
