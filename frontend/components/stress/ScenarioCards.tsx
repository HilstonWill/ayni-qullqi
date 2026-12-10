"use client";
import { NivelBadge, Soles } from "@/components/Nivel";
import { InfoTip } from "@/components/ui/info-tip";
import { meses } from "@/lib/engine/format";
import { ESCENARIOS, type EscenarioId, type ResultadoEscenario, type Sector, type Supuestos } from "@/lib/engine/types";
import { ESCENARIO_LABEL, NIVEL_COLOR } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useAyni } from "@/store/useAyni";

const FUENTE_CAIDA = "Supuesto DEMO basado en el escenario de riesgo CENEPRED 2026-2027; ajustar con datos de la MYPE";
const HORIZONTE = 12; // meses que muestra la barra de caja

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
  const foco = useAyni((s) => s.escenarioFoco);
  const setFoco = useAyni((s) => s.setEscenarioFoco);

  return (
    <div data-guia="escenarios" className={cn("grid gap-3", compacto ? "grid-cols-1" : "grid-cols-1 md:grid-cols-3")}>
      {ESCENARIOS.map((id) => {
        const e = escenarios[id];
        const caida = supuestos.caidas[sector][id];
        const alza = supuestos.alzaCostos[id];
        const m = e.mesesQueAguantaCaja;
        const fraccion = m === "∞" ? 1 : Math.min(1, m / HORIZONTE);
        const activo = foco === id;
        const atenuado = foco !== null && !activo;
        return (
          <div
            role="button"
            tabIndex={0}
            key={id}
            onClick={() => setFoco(activo ? null : id)}
            onKeyDown={(ev) => {
              if (ev.key === "Enter" || ev.key === " ") {
                ev.preventDefault();
                setFoco(activo ? null : id);
              }
            }}
            aria-pressed={activo}
            className={cn(
              "group relative overflow-hidden rounded-2xl border bg-white p-4 text-left shadow-panel transition-all duration-200 hover:-translate-y-0.5 hover:shadow-alza focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-andino",
              activo ? "border-andino ring-1 ring-andino" : "border-linea",
              atenuado && "opacity-60",
            )}
          >
            <span className="absolute inset-x-0 top-0 h-1" style={{ background: NIVEL_COLOR[e.nivel] }} />
            <div className="mb-3 flex items-start justify-between gap-2">
              <div>
                <div className="font-display text-base font-semibold leading-tight text-tinta">{ESCENARIO_LABEL[id]}</div>
                <div className="mt-0.5 flex items-center gap-1 text-xs text-tinta-tenue">
                  Ventas {caida === 0 ? "sin caída" : `−${Math.round(caida * 100)} %`}
                  {alza > 0 && ` · costos +${Math.round(alza * 100)} %`}
                  <InfoTip supuesto="Supuesto, ajustar con datos de la MYPE." fuente={FUENTE_CAIDA} />
                </div>
              </div>
              <NivelBadge nivel={e.nivel} />
            </div>

            <div className="rounded-xl bg-andino-wash p-3">
              <div className="flex items-center justify-between text-xs text-tinta-suave">
                <span className="flex items-center gap-1">
                  Su caja aguanta
                  <InfoTip supuesto="Si el flujo es negativo: ahorros ÷ pérdida mensual. Si es positivo, la caja no se agota." />
                </span>
                <b className="text-sm font-semibold text-tinta">{meses(m)}</b>
              </div>
              <div className="mt-2 flex gap-[2px]" aria-hidden>
                {Array.from({ length: HORIZONTE }, (_, k) => (
                  <span
                    key={k}
                    className="h-2 flex-1 rounded-[2px] transition-colors duration-500"
                    style={{ background: k < Math.round(fraccion * HORIZONTE) ? NIVEL_COLOR[e.nivel] : "#E3E6E1" }}
                  />
                ))}
              </div>
              <div className="mt-1 flex justify-between text-[11px] text-tinta-tenue">
                <span>hoy</span>
                <span>{HORIZONTE} meses</span>
              </div>
            </div>

            <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-sm">
              <Fila label="Ventas del mes" valor={e.ventas} tip="ventas × (1 − caída del escenario)" />
              <Fila label="Le queda tras gastos" valor={e.margenOperativo} tip="ventas × (1 − costos variables) − gastos fijos" />
              <Fila label="Tras pagar su cuota" valor={e.flujoLibre} tip="margen − cuota actual" destacado />
              <div>
                <dt className="flex items-center gap-1 text-xs text-tinta-tenue">
                  Cuota nueva posible
                  <InfoTip
                    supuesto={`máx(0, flujo × ${supuestos.factorSeguridad}). Margen de seguridad: ${Math.round((1 - supuestos.factorSeguridad) * 100)} % del flujo.`}
                    fuente="Factor de seguridad DEMO (editable en Supuestos)"
                  />
                </dt>
                <dd className="font-display text-base font-bold text-andino-dark">
                  <Soles valor={e.cuotaMaximaPagable} />
                </dd>
              </div>
            </dl>
            {!compacto && (
              <div className="mt-2 text-[11px] font-medium text-tinta-tenue opacity-0 transition group-hover:opacity-100">
                {activo ? "Toque de nuevo para ver todos" : "Toque para resaltar en el gráfico"}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function Fila({ label, valor, tip, destacado }: { label: string; valor: number; tip: string; destacado?: boolean }) {
  return (
    <div>
      <dt className="flex items-center gap-1 text-xs text-tinta-tenue">
        {label}
        <InfoTip supuesto={tip} fuente="Datos ingresados por la MYPE + supuestos DEMO" />
      </dt>
      <dd className={cn("font-semibold text-tinta", destacado && (valor < 0 ? "text-semaforo-rojo" : "text-semaforo-verde"))}>
        <Soles valor={valor} />
      </dd>
    </div>
  );
}
