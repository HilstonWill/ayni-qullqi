"use client";
import { AlertTriangle, BadgeCheck, Banknote, CheckCheck, ShieldHalf } from "lucide-react";
import { useState } from "react";
import { Kpi } from "@/components/Kpi";
import { DistribucionSemaforo, PortfolioTable } from "@/components/caja/PortfolioTable";
import { PreapprovalDrawer } from "@/components/caja/PreapprovalDrawer";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { soles } from "@/lib/engine/format";
import type { Nivel } from "@/lib/engine/types";
import { useSupuestos } from "@/lib/hooks";
import { useIndicadores } from "@/lib/indicadores";
import { montoSugerido } from "@/lib/labels";
import { useAyni } from "@/store/useAyni";

export function CajaDashboard({ maxFilas }: { maxFilas?: number }) {
  const ind = useIndicadores();
  const s = useSupuestos();
  const estados = useAyni((x) => x.estados);
  const setEstado = useAyni((x) => x.setEstado);
  const [abierto, setAbierto] = useState<string | null>(null);
  const [semaforo, setSemaforo] = useState<Nivel | "">("");
  const cliente = ind.cartera.find((c) => c.id === abierto) ?? null;

  const verdesPendientes = ind.cartera.filter((c) => c.recomendacion.nivelGlobal === "verde" && !estados[c.id] && montoSugerido(c.recomendacion) > 0);
  const preaprobarVerdes = () => {
    const fecha = new Date().toISOString();
    let total = 0;
    for (const c of verdesPendientes) {
      const m = montoSugerido(c.recomendacion);
      total += m;
      setEstado(c.id, { tipo: "preaprobado", monto: m, fecha });
    }
    toast(`${verdesPendientes.length} preaprobaciones simuladas`, `${soles(total)} con garantía DU 015-2026`);
  };

  const total = ind.cartera.length || 1;
  return (
    <div className="space-y-5">
      <div data-guia="kpis" className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi
          label="Clientes en distritos rojos"
          valor={ind.enRojos.length}
          tono="rojo"
          icono={<AlertTriangle />}
          progreso={ind.enRojos.length / total}
          pie={`${Math.round((ind.enRojos.length / total) * 100)} % de la cartera`}
        />
        <Kpi
          label="Preaprobados"
          valor={ind.preaprobados.length}
          sufijo={` / ${ind.cartera.length}`}
          tono="verde"
          icono={<BadgeCheck />}
          progreso={ind.preaprobados.length / total}
          pie={`${ind.reprogramados.length} reprogramaciones propuestas`}
        />
        <Kpi label="Monto preaprobado" valor={ind.montoPreaprobado} tipo="soles" icono={<Banknote />} pie="Preaprobación simulada" />
        <Kpi
          label="Mora evitada estimada"
          valor={ind.moraEvitada}
          tipo="soles"
          tono="acento"
          icono={<ShieldHalf />}
          pie={`Supuesto: ${Math.round(s.moraEvitadaPct * 100)} % del último crédito`}
          tip={`Supuesto DEMO: sin respaldo, el ${Math.round(s.moraEvitadaPct * 100)} % del último crédito de cada cliente respaldado caería en mora (referencia: BCRP, El Niño 1997-98). Ajustar con datos de la Caja.`}
        />
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_300px]">
        <DistribucionSemaforo cartera={ind.cartera} filtro={semaforo} onFiltro={setSemaforo} />
        <div data-guia="masivo" className="flex flex-col justify-between gap-3 rounded-2xl border border-linea bg-andino-deep p-5 text-white shadow-panel">
          <div>
            <div className="font-display text-lg font-semibold">Preaprobación masiva</div>
            <p className="mt-1 text-sm text-white/75">
              {verdesPendientes.length
                ? `${verdesPendientes.length} clientes en verde esperan su preaprobación.`
                : "Todos los clientes en verde ya están preaprobados."}
            </p>
          </div>
          <Button variant="acento" size="lg" onClick={preaprobarVerdes} disabled={!verdesPendientes.length}>
            <CheckCheck /> Preaprobar los verdes
          </Button>
        </div>
      </div>

      <PortfolioTable cartera={ind.cartera} onAbrir={setAbierto} maxFilas={maxFilas} semaforo={semaforo} onSemaforo={setSemaforo} />
      {cliente && <PreapprovalDrawer cliente={cliente} onClose={() => setAbierto(null)} />}
    </div>
  );
}
