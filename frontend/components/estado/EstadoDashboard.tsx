"use client";
import { Building2, HandCoins, Percent, Users } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Kpi } from "@/components/Kpi";
import { DistrictMap } from "@/components/map/DistrictMap";
import { Legend } from "@/components/map/Legend";
import { Switch } from "@/components/ui/form";
import { contarNiveles } from "@/lib/alerts/rules";
import { useIndicadores } from "@/lib/indicadores";
import { MES_LABEL, MESES, type Mes } from "@/lib/labels";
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
    <div className="inline-flex rounded-lg border border-stone-300 bg-white p-0.5">
      {MESES.map((m: Mes) => (
        <button
          key={m}
          onClick={() => setMes(m)}
          className={cn("rounded-md px-3 py-1.5 text-sm font-semibold transition", mes === m ? "bg-andino text-white" : "text-stone-600 hover:bg-stone-100")}
        >
          {MES_LABEL[m]}
        </button>
      ))}
    </div>
  );
}

export function EstadoDashboard({ altoMapa = 540, compacto = false }: { altoMapa?: number; compacto?: boolean }) {
  const mes = useAyni((s) => s.mes);
  const ubigeoMype = useAyni((s) => s.ubigeoMype);
  const mypeCargada = useAyni((s) => s.mypeCargada);
  const alertas = useDatos((s) => s.alertas);
  const ind = useIndicadores();
  const { simular, simulando } = useSimularSequia();
  const [mosaicos, setMosaicos] = useState(true);
  const conteo = contarNiveles(alertas, mes);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="MYPE en riesgo" valor={ind.enRiesgo.length} tono="rojo" icono={<Users />} tip="Clientes de la cartera demo en distritos con alerta ámbar o roja." />
        <Kpi label="MYPE con respaldo" valor={ind.conRespaldo} tono="verde" icono={<HandCoins />} tip="Preaprobación simulada o reprogramación propuesta." />
        <Kpi label="Cobertura" valor={ind.cobertura * 100} sufijo=" %" icono={<Percent />} tip="MYPE en riesgo que ya tienen respaldo ÷ MYPE en riesgo." />
        <Kpi
          label="Garantía estatal movilizada"
          valor={ind.garantiaMovilizada}
          tipo="soles"
          tono="acento"
          icono={<Building2 />}
          tip="Σ monto preaprobado × cobertura de la garantía DU 015-2026 (95 % agro; otros sectores: supuesto)."
        />
      </div>

      <div className="rounded-xl border border-stone-200 bg-white p-3 shadow-sm sm:p-4">
        <div className="mb-3 flex flex-wrap items-center gap-3">
          <div className="mr-auto">
            <div className="font-display text-lg font-bold">Alerta de sequía por distrito · {MES_LABEL[mes]}</div>
            <div className="text-sm text-stone-600">
              <b className="text-semaforo-rojo">{conteo.rojo + conteo.ambar}</b> de {alertas.length} distritos del mapa en alerta · fuente: DEMO basada en
              escenario CENEPRED
            </div>
          </div>
          {!compacto && <SelectorMes />}
          <Switch checked={simulando} onChange={(v) => v && simular()} label="Simular avance de la sequía" />
        </div>
        <DistrictMap mes={mes} alertas={alertas} conteos={ind.conteos} alto={altoMapa} conMosaicos={mosaicos} resaltar={mypeCargada ? ubigeoMype : undefined} />
        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <Legend conteo={conteo} />
          {!compacto && (
            <label className="flex items-center gap-2 text-xs text-stone-500">
              <input type="checkbox" checked={!mosaicos} onChange={(e) => setMosaicos(!e.target.checked)} />
              Fondo liso (sin internet)
            </label>
          )}
        </div>
      </div>
    </div>
  );
}
