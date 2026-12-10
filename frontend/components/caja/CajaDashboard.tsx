"use client";
import { AlertTriangle, BadgeCheck, Banknote, ShieldHalf } from "lucide-react";
import { useState } from "react";
import { Kpi } from "@/components/Kpi";
import { PortfolioTable } from "@/components/caja/PortfolioTable";
import { PreapprovalDrawer } from "@/components/caja/PreapprovalDrawer";
import { useIndicadores } from "@/lib/indicadores";
import { useSupuestos } from "@/lib/hooks";

export function CajaDashboard({ maxFilas }: { maxFilas?: number }) {
  const ind = useIndicadores();
  const s = useSupuestos();
  const [abierto, setAbierto] = useState<string | null>(null);
  const cliente = ind.cartera.find((c) => c.id === abierto) ?? null;

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Kpi label="Clientes en distritos rojos" valor={ind.enRojos.length} tono="rojo" icono={<AlertTriangle />} />
        <Kpi label="Preaprobados" valor={ind.preaprobados.length} sufijo={` / ${ind.cartera.length}`} tono="verde" icono={<BadgeCheck />} />
        <Kpi label="Monto preaprobado" valor={ind.montoPreaprobado} tipo="soles" icono={<Banknote />} />
        <Kpi
          label="Mora evitada estimada"
          valor={ind.moraEvitada}
          tipo="soles"
          tono="acento"
          icono={<ShieldHalf />}
          tip={`Supuesto DEMO: sin respaldo, el ${Math.round(s.moraEvitadaPct * 100)} % del último crédito de cada cliente respaldado caería en mora (referencia: BCRP, El Niño 1997-98). Ajustar con datos de la Caja.`}
        />
      </div>
      <PortfolioTable cartera={ind.cartera} onAbrir={setAbierto} maxFilas={maxFilas} />
      {cliente && <PreapprovalDrawer cliente={cliente} onClose={() => setAbierto(null)} />}
    </div>
  );
}
