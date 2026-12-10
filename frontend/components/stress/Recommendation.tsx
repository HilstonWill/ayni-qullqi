"use client";
import { Banknote, CalendarClock, CheckCircle2, ShieldCheck, Store, XCircle } from "lucide-react";
import { NivelBadge, Soles } from "@/components/Nivel";
import { InfoTip } from "@/components/ui/info-tip";
import { soles } from "@/lib/engine/format";
import { cuotaConGracia, tasaMensual } from "@/lib/engine/loan";
import type { EscenarioId, Recomendacion as Rec, ResultadoEscenario } from "@/lib/engine/types";
import { useSupuestos } from "@/lib/hooks";
import { TIPO_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useAyni } from "@/store/useAyni";

const ACENTO = { verde: "border-l-semaforo-verde", ambar: "border-l-semaforo-ambar", rojo: "border-l-semaforo-rojo" };
const TITULO = {
  verde: "Crédito pagable incluso con sequía fuerte",
  ambar: "Pagable solo con sequía moderada",
  rojo: "No recomendamos un crédito nuevo",
};
const PLAZOS = [6, 9, 12, 18, 24];

export function Recommendation({
  rec,
  escenarios,
  grande = false,
  conSupuestos = true,
}: {
  rec: Rec;
  escenarios?: Record<EscenarioId, ResultadoEscenario>;
  grande?: boolean;
  conSupuestos?: boolean;
}) {
  const credito = rec.tipo === "credito" ? rec : rec.creditoAlternativo;
  return (
    <div data-guia="recomendacion" className={cn("rounded-2xl border border-l-4 border-linea bg-white p-5 shadow-panel", ACENTO[rec.nivelGlobal])}>
      <div className="flex flex-wrap items-center gap-2">
        <NivelBadge nivel={rec.nivelGlobal} texto={`Semáforo ${rec.nivelGlobal === "ambar" ? "ámbar" : rec.nivelGlobal}`} />
        <span className="text-xs font-medium text-tinta-tenue">{TIPO_LABEL[rec.tipo]}</span>
      </div>
      <h4 className={cn("mt-3 font-display font-bold leading-tight text-tinta", grande ? "text-2xl" : "text-lg")}>{TITULO[rec.nivelGlobal]}</h4>
      <p className={cn("mt-1.5 leading-relaxed text-tinta-suave", grande ? "text-base" : "text-sm")}>{rec.textoSimple}</p>

      {credito && credito.monto > 0 && (
        <div className="mt-4 grid grid-cols-3 gap-2">
          <Dato icono={<Banknote />} label={rec.tipo === "credito" ? "Monto" : "Crédito puente"} grande={grande}>
            <Soles valor={credito.monto} />
            <InfoTip
              className="ml-1"
              supuesto={`Tope: ${soles(rec.tope)} (50 % del último crédito, máx. S/ 10,000). Redondeado a S/ 100.`}
            />
          </Dato>
          <Dato icono={<CalendarClock />} label="Plazo · gracia" grande={grande}>
            {credito.plazoMeses} m · {credito.graciaMeses} m
          </Dato>
          <Dato icono={<ShieldCheck />} label="Cuota" grande={grande}>
            <Soles valor={credito.cuota} />
            <InfoTip className="ml-1" supuesto="Sistema francés. Durante la gracia los intereses se capitalizan." fuente="TEA DEMO (editable)" />
          </Dato>
        </div>
      )}

      {credito && credito.monto > 0 && escenarios && (
        <SimuladorPlazo
          monto={credito.monto}
          gracia={credito.graciaMeses}
          plazoRecomendado={credito.plazoMeses}
          flujo={rec.tipo === "credito" ? escenarios.fuerte.flujoLibre : escenarios.moderada.flujoLibre}
          escenario={rec.tipo === "credito" ? "sequía fuerte" : "sequía moderada"}
        />
      )}

      {rec.tipo !== "credito" && (
        <p className="mt-4 flex items-start gap-2 rounded-xl bg-terracota-light/60 p-3 text-sm text-tinta">
          <Store className="mt-0.5 h-4 w-4 shrink-0 text-terracota" />
          <span>
            Alternativa responsable: venta anticipada a compradores aliados
            {rec.tipo === "reprogramacion" && " y reprogramación de la cuota actual (DU 015-2026)"}. Así se evita el sobreendeudamiento.
          </span>
        </p>
      )}

      {conSupuestos && (
        <details className="group mt-4 text-sm">
          <summary className="cursor-pointer font-medium text-andino-dark hover:underline">Ver supuestos y fuentes</summary>
          <ul className="mt-2 list-disc space-y-0.5 pl-5 text-tinta-suave">
            {rec.supuestos.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
          <ul className="mt-2 list-disc space-y-0.5 pl-5 text-tinta-tenue">
            {rec.fuentes.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}

/** El mismo monto a otros plazos: ¿la cuota sigue siendo pagable en el escenario de referencia? */
function SimuladorPlazo({
  monto,
  gracia,
  plazoRecomendado,
  flujo,
  escenario,
}: {
  monto: number;
  gracia: number;
  plazoRecomendado: number;
  flujo: number;
  escenario: string;
}) {
  const s = useSupuestos();
  const elegido = useAyni((x) => x.plazoElegido);
  const setElegido = useAyni((x) => x.setPlazoElegido);
  const i = tasaMensual(s.tea);
  const plazos = [...new Set([...PLAZOS, plazoRecomendado])].sort((a, b) => a - b);
  const plazo = elegido && plazos.includes(elegido) ? elegido : plazoRecomendado;
  const g = Math.min(gracia, plazo - 1);
  const cuota = cuotaConGracia(monto, plazo, g, i);
  const total = cuota * (plazo - g);
  const pagable = flujo - cuota >= 0;
  const holgura = flujo > 0 ? Math.max(0, Math.min(1, cuota / flujo)) : 1;

  return (
    <div data-guia="plazo" className="mt-4 rounded-xl border border-linea bg-andino-wash/60 p-3.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-sm font-semibold text-tinta">Simulador de plazo</span>
        <div className="inline-flex rounded-lg border border-linea bg-white p-0.5" role="group" aria-label="Plazo en meses">
          {plazos.map((p) => (
            <button
              key={p}
              onClick={() => setElegido(p === plazoRecomendado ? null : p)}
              aria-pressed={p === plazo}
              className={cn(
                "min-w-9 rounded-md px-2 py-1 text-xs font-semibold tabular transition",
                p === plazo ? "bg-andino text-white" : "text-tinta-suave hover:bg-andino-wash",
              )}
            >
              {p}m
            </button>
          ))}
        </div>
      </div>
      <div className="mt-3 grid grid-cols-[auto_1fr] items-center gap-x-4 gap-y-1">
        <div>
          <div className="text-xs text-tinta-tenue">Cuota a {plazo} meses</div>
          <div className="font-display text-xl font-bold text-tinta">
            <Soles valor={cuota} />
          </div>
        </div>
        <div>
          <div className="flex justify-between text-[11px] text-tinta-tenue">
            <span>Parte del flujo con {escenario}</span>
            <span className="tabular">{Math.round(holgura * 100)} %</span>
          </div>
          <div className="mt-1 h-2 overflow-hidden rounded-full bg-white">
            <div
              className={cn("h-full rounded-full transition-all duration-500", pagable ? "bg-semaforo-verde" : "bg-semaforo-rojo")}
              style={{ width: `${holgura * 100}%` }}
            />
          </div>
        </div>
      </div>
      <div className={cn("mt-2 flex items-center gap-1.5 text-xs font-medium", pagable ? "text-semaforo-verde" : "text-semaforo-rojo")}>
        {pagable ? <CheckCircle2 className="h-3.5 w-3.5" /> : <XCircle className="h-3.5 w-3.5" />}
        {pagable ? `Pagable con ${escenario}` : `No alcanza con ${escenario}`}
        <span className="font-normal text-tinta-tenue">· total a pagar {soles(total)}</span>
        {plazo !== plazoRecomendado && <span className="font-normal text-tinta-tenue">· recomendado: {plazoRecomendado} m</span>}
      </div>
    </div>
  );
}

function Dato({ icono, label, children, grande }: { icono: React.ReactNode; label: string; children: React.ReactNode; grande?: boolean }) {
  return (
    <div className="rounded-xl border border-linea bg-white p-2.5">
      <div className="flex items-center gap-1 text-xs text-tinta-tenue [&_svg]:h-3.5 [&_svg]:w-3.5">
        {icono}
        {label}
      </div>
      <div className={cn("mt-0.5 flex items-center font-display font-bold text-tinta", grande ? "text-xl" : "text-base")}>{children}</div>
    </div>
  );
}
