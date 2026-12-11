"use client";
import { FINANCIAMIENTO } from "@ayni/financial-engine";
import { CheckCircle2, Circle } from "lucide-react";
import { FinanciamientoCard } from "@/components/mype/Resultados";
import { SimuladorCredito } from "@/components/mype/SimuladorCredito";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEvaluacionMype, useSupuestos } from "@/lib/hooks";
import { useMype } from "@/store/mype";

export default function FinanciamientoPage() {
  const ev = useEvaluacionMype();
  const s = useSupuestos();
  const e = useMype((st) => st.entrada);
  const f = ev.financiamiento;
  const ruta = [
    { ok: ev.diagnostico.estado === "completo", t: "Completar los cinco datos" },
    { ok: e.registraVentas === true && e.registraGastos === true, t: "Registrar ventas y gastos al menos 3 meses" },
    { ok: e.separaFinanzas === true, t: "Separar finanzas del negocio y de la familia" },
    { ok: (ev.diagnostico.indicadores?.autonomiaSinVentasMeses ?? 0) >= s.umbralReservaMeses, t: `Reserva de al menos ${s.umbralReservaMeses} mes de gastos inevitables` },
    { ok: (ev.escenarios?.severo.flujoLibre ?? -1) > 0, t: "Flujo positivo aun en el escenario severo" },
  ];
  const destacados =
    f.decision === "credito_sugerido"
      ? ["emergencia", "capital_trabajo", "agrario"]
      : f.alternativa === "reprogramacion"
        ? ["reprogramacion", "gracia", "refinanciamiento"]
        : ["preparacion"];
  return (
    <>
      <PageHeader
        vista="financiamiento"
        titulo="Ruta de financiamiento"
        descripcion="Primero la capacidad de pago, después el crédito. Si el escenario severo no permite pagar, se muestran alternativas de recuperación. No son ofertas reales."
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <div className="grid content-start gap-5">
          <FinanciamientoCard f={f} />
          <Card>
            <CardHeader>
              <CardTitle>Ruta de preparación</CardTitle>
              <CardDescription>Pasos que fortalecen su solicitud.</CardDescription>
            </CardHeader>
            <CardContent>
              <ol className="grid gap-2">
                {ruta.map((r) => (
                  <li key={r.t} className="flex items-center gap-2 text-sm">
                    {r.ok ? <CheckCircle2 className="h-5 w-5 text-semaforo-verde" /> : <Circle className="h-5 w-5 text-tinta-tenue" />}
                    <span className={r.ok ? "" : "text-tinta-suave"}>{r.t}</span>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>
        </div>
        <SimuladorCredito
          key={`${f.monto}-${f.plazoMeses}-${f.graciaMeses}`}
          inicial={{ monto: f.monto ?? 2000, tea: e.tea ?? s.tea, plazoMeses: f.plazoMeses ?? s.plazoMeses, graciaMeses: f.graciaMeses ?? 0 }}
        />
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Opciones referenciales</CardTitle>
            <CardDescription>Finalidad, requisitos referenciales y advertencias. Verifique siempre con su entidad.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {FINANCIAMIENTO.map((o) => (
              <div key={o.id} className={`rounded-xl border p-3 ${destacados.includes(o.id) ? "border-andino bg-andino-wash" : "border-linea bg-white"}`}>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-semibold">{o.nombre}</span>
                  {destacados.includes(o.id) && <Badge>Para su caso</Badge>}
                  {o.estadoVerificacion === "pendiente" && <Badge variant="outline">Fuente pendiente de verificación</Badge>}
                </div>
                <p className="mt-1 text-sm text-tinta-suave">{o.finalidad}</p>
                <ul className="mt-1 list-disc pl-5 text-xs">
                  {o.requisitosReferenciales.map((x) => (
                    <li key={x}>{x}</li>
                  ))}
                </ul>
                {o.advertencias.map((a) => (
                  <p key={a} className="mt-1 text-xs text-semaforo-ambarTexto">
                    ⚠ {a}
                  </p>
                ))}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
