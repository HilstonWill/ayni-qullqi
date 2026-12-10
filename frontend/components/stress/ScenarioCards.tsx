"use client";
import { NivelBadge, Soles } from "@/components/Nivel";
import { InfoTip } from "@/components/ui/info-tip";
import { meses } from "@/lib/engine/format";
import { ESCENARIOS, type EscenarioId, type ResultadoEscenario, type Sector, type Supuestos } from "@/lib/engine/types";
import { ESCENARIO_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";

const BORDE = { verde: "border-t-semaforo-verde", ambar: "border-t-semaforo-ambar", rojo: "border-t-semaforo-rojo" };
const FUENTE_CAIDA = "Supuesto DEMO basado en el escenario de riesgo CENEPRED 2026-2027; ajustar con datos de la MYPE";

export function ScenarioCards({
  escenarios,
  supuestos,
  sector,
  compacto = false,
}: {
  escenarios: Record<EscenarioId, ResultadoEscenario>;
  supuestos: Supuestos;
  sector: Sector;
  compacto?: boolean;
}) {
  return (
    <div className={cn("grid gap-2", compacto ? "grid-cols-1" : "grid-cols-1 md:grid-cols-3 md:gap-3")}>
      {ESCENARIOS.map((id) => {
        const e = escenarios[id];
        const caida = supuestos.caidas[sector][id];
        const alza = supuestos.alzaCostos[id];
        return (
          <div key={id} className={cn("rounded-xl border border-t-4 bg-white p-3 shadow-sm", BORDE[e.nivel])}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <div>
                <div className="font-display text-base font-bold leading-tight">{ESCENARIO_LABEL[id]}</div>
                <div className="text-xs text-stone-500">
                  Ventas {caida === 0 ? "sin caída" : `−${Math.round(caida * 100)} %`}
                  {alza > 0 && ` · costos +${Math.round(alza * 100)} %`}
                  <InfoTip className="ml-1" supuesto="Supuesto, ajustar con datos de la MYPE." fuente={FUENTE_CAIDA} />
                </div>
              </div>
              <NivelBadge nivel={e.nivel} />
            </div>
            <dl className={cn("grid gap-x-3 gap-y-1 text-sm", compacto ? "grid-cols-2" : "grid-cols-2")}>
              <Fila label="Ventas del mes" valor={e.ventas} tip="ventas × (1 − caída del escenario)" />
              <Fila label="Le queda tras gastos" valor={e.margenOperativo} tip="ventas × (1 − costos variables) − gastos fijos" />
              <Fila label="Tras pagar su cuota" valor={e.flujoLibre} tip="margen − cuota actual" destacado />
              <div>
                <dt className="flex items-center gap-1 text-xs text-stone-500">
                  Su caja aguanta
                  <InfoTip supuesto="Si el flujo es negativo: ahorros ÷ pérdida mensual. Si es positivo, la caja no se agota." />
                </dt>
                <dd className={cn("font-semibold", e.mesesQueAguantaCaja === "∞" ? "text-semaforo-verde" : "text-stone-900")}>
                  {meses(e.mesesQueAguantaCaja)}
                </dd>
              </div>
              <div className="col-span-2 mt-1 rounded-lg bg-arena px-2 py-1.5">
                <dt className="flex items-center gap-1 text-xs text-stone-600">
                  Cuota nueva que podría pagar
                  <InfoTip
                    supuesto={`máx(0, flujo × ${supuestos.factorSeguridad}). Se deja un margen de seguridad del ${Math.round(
                      (1 - supuestos.factorSeguridad) * 100,
                    )} % del flujo.`}
                    fuente="Factor de seguridad DEMO (editable en /supuestos)"
                  />
                </dt>
                <dd className="font-display text-lg font-bold text-andino-dark">
                  <Soles valor={e.cuotaMaximaPagable} />
                </dd>
              </div>
            </dl>
          </div>
        );
      })}
    </div>
  );
}

function Fila({ label, valor, tip, destacado }: { label: string; valor: number; tip: string; destacado?: boolean }) {
  return (
    <div>
      <dt className="flex items-center gap-1 text-xs text-stone-500">
        {label}
        <InfoTip supuesto={tip} fuente="Datos ingresados por la MYPE + supuestos DEMO" />
      </dt>
      <dd className={cn("font-semibold", destacado && (valor < 0 ? "text-semaforo-rojo" : "text-semaforo-verde"))}>
        <Soles valor={valor} />
      </dd>
    </div>
  );
}
