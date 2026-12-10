"use client";
import { RotateCcw, ShieldCheck, Undo2 } from "lucide-react";
import { NivelBadge } from "@/components/Nivel";
import { BuyersList } from "@/components/stress/BuyersList";
import { CashRunwayChart } from "@/components/stress/CashRunwayChart";
import { Recommendation } from "@/components/stress/Recommendation";
import { ScenarioCards } from "@/components/stress/ScenarioCards";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Sheet } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import { pct, soles } from "@/lib/engine/format";
import { useSupuestos, type ClienteEvaluado } from "@/lib/hooks";
import { montoSugerido, SECTOR_LABEL, SECTORES_AGRO } from "@/lib/labels";
import { useAyni } from "@/store/useAyni";

export function PreapprovalDrawer({ cliente, onClose }: { cliente: ClienteEvaluado | null; onClose: () => void }) {
  const estados = useAyni((s) => s.estados);
  const setEstado = useAyni((s) => s.setEstado);
  const supuestos = useSupuestos();
  if (!cliente) return null;

  const rec = cliente.recomendacion;
  const monto = montoSugerido(rec);
  const est = estados[cliente.id];
  const agro = SECTORES_AGRO.includes(cliente.sector);
  const garantia = agro ? supuestos.garantiaPctAgro : supuestos.garantiaPctOtros;

  const preaprobar = () => {
    setEstado(cliente.id, { tipo: "preaprobado", monto, fecha: new Date().toISOString() });
    toast("Preaprobación simulada registrada", `${cliente.nombre}: ${soles(monto)} · garantía DU 015-2026`);
  };
  const reprogramar = () => {
    setEstado(cliente.id, { tipo: "reprogramacion", monto: 0, fecha: new Date().toISOString() });
    toast("Reprogramación propuesta (simulación)", `${cliente.nombre} · DU 015-2026`);
  };

  return (
    <Sheet
      open
      onClose={onClose}
      title={
        <span className="flex items-center gap-2">
          {cliente.nuevo && <Badge variant="nueva">NUEVA</Badge>}
          {cliente.nombre}
        </span>
      }
    >
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2 text-sm text-stone-600">
          <span>
            {cliente.distrito}, {cliente.provincia}
          </span>
          · <span>{SECTOR_LABEL[cliente.sector]}</span>· Alerta <NivelBadge nivel={cliente.nivelDistrito} />
        </div>

        <div className="grid grid-cols-2 gap-2 rounded-xl border border-stone-200 bg-white p-3 text-sm sm:grid-cols-3">
          {[
            ["Ventas/mes", soles(cliente.ventasMensuales)],
            ["Costos variables", pct(cliente.costosVariablesPct)],
            ["Gastos fijos", soles(cliente.costosFijosMensuales)],
            ["Cuota actual", soles(cliente.cuotaActual)],
            ["Caja", soles(cliente.cajaDisponible)],
            ["Último crédito", soles(cliente.ultimoCreditoMonto ?? 0)],
          ].map(([k, v]) => (
            <div key={k}>
              <div className="text-xs text-stone-500">{k}</div>
              <div className="font-semibold">{v}</div>
            </div>
          ))}
        </div>

        <Recommendation rec={rec} />
        <ScenarioCards escenarios={cliente.escenarios} supuestos={supuestos} sector={cliente.sector} compacto />

        <div className="rounded-xl border border-stone-200 bg-white p-3">
          <div className="mb-1 text-sm font-semibold">Caja proyectada a 12 meses (con el crédito sugerido)</div>
          <CashRunwayChart entrada={cliente} supuestos={supuestos} recomendacion={rec} alto={200} />
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-andino/30 bg-andino-light p-3 text-sm text-andino-dark">
          <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />
          <span>
            Cubierto por garantía DU 015-2026 (hasta 95 % en agro). Cobertura usada en la demo: <b>{pct(garantia)}</b>
            {agro ? " (sector agro)" : " (supuesto para otros sectores, verificar)"}.
          </span>
        </div>

        {rec.nivelGlobal !== "verde" && (
          <div>
            <div className="mb-2 text-sm font-semibold">Compradores aliados para venta anticipada</div>
            <BuyersList sector={cliente.sector} provincia={cliente.provincia} />
          </div>
        )}

        <div className="sticky bottom-0 -mx-5 flex flex-wrap gap-2 border-t border-stone-200 bg-arena px-5 py-3">
          {est ? (
            <>
              <Badge variant={est.tipo === "preaprobado" ? "verde" : "ambar"} className="px-3 py-1 text-sm">
                {est.tipo === "preaprobado" ? `Preaprobado (simulación): ${soles(est.monto)}` : "Reprogramación propuesta"}
              </Badge>
              <Button variant="ghost" size="sm" onClick={() => setEstado(cliente.id, null)}>
                <Undo2 /> Deshacer
              </Button>
            </>
          ) : (
            <>
              {monto > 0 && (
                <Button size="lg" onClick={preaprobar}>
                  <ShieldCheck /> Preaprobar {soles(monto)}
                </Button>
              )}
              {(rec.nivelGlobal === "rojo" || cliente.cuotaActual > 0) && (
                <Button size="lg" variant="outline" onClick={reprogramar}>
                  <RotateCcw /> Proponer reprogramación
                </Button>
              )}
            </>
          )}
        </div>
      </div>
    </Sheet>
  );
}
