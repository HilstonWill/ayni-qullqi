"use client";
import { useMemo } from "react";
import { CartesianGrid, Legend, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { soles } from "@/lib/engine/format";
import { evolucionCaja } from "@/lib/engine/stress";
import type { EntradaMype, Recomendacion, Supuestos } from "@/lib/engine/types";
import { ESCENARIO_LABEL } from "@/lib/labels";

/** Evolución de la caja en 12 meses por escenario, incluyendo la cuota del crédito recomendado. */
export function CashRunwayChart({
  entrada,
  supuestos,
  recomendacion,
  alto = 240,
}: {
  entrada: EntradaMype;
  supuestos: Supuestos;
  recomendacion: Recomendacion;
  alto?: number;
}) {
  const datos = useMemo(() => {
    const cuota = recomendacion.tipo === "credito" ? recomendacion.cuota : 0;
    const gracia = recomendacion.tipo === "credito" ? recomendacion.graciaMeses : 0;
    const desembolso = recomendacion.tipo === "credito" ? recomendacion.monto : 0;
    return evolucionCaja({ ...entrada, cajaDisponible: entrada.cajaDisponible + desembolso }, supuestos, 12, cuota, gracia);
  }, [entrada, supuestos, recomendacion]);

  return (
    <div style={{ height: alto }} className="w-full">
      <ResponsiveContainer width="100%" height="100%">
        <LineChart data={datos} margin={{ top: 8, right: 12, left: 4, bottom: 0 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#e7e5e4" />
          <XAxis dataKey="mes" tickFormatter={(m) => `M${m}`} tick={{ fontSize: 12 }} />
          <YAxis tickFormatter={(v) => `${Math.round(v / 1000)}k`} tick={{ fontSize: 12 }} width={36} />
          <Tooltip formatter={(v: number) => soles(v)} labelFormatter={(m) => `Mes ${m}`} />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <ReferenceLine y={0} stroke="#DC2626" strokeDasharray="4 4" />
          <Line type="monotone" dataKey="normal" name={ESCENARIO_LABEL.normal} stroke="#16A34A" strokeWidth={2} dot={false} isAnimationActive={false} />
          <Line type="monotone" dataKey="moderada" name={ESCENARIO_LABEL.moderada} stroke="#D97706" strokeWidth={2} dot={false} isAnimationActive={false} />
          <Line type="monotone" dataKey="fuerte" name={ESCENARIO_LABEL.fuerte} stroke="#DC2626" strokeWidth={2.5} dot={false} isAnimationActive={false} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
