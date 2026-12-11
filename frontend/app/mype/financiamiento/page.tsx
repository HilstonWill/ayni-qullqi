"use client";
import Link from "next/link";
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
    { ok: ev.diagnostico.estado === "completo", t: "Tener sus 5 datos completos" },
    { ok: e.registraVentas === true && e.registraGastos === true, t: "Anotar ventas y gastos (cuaderno o esta app) al menos 3 meses" },
    { ok: e.separaFinanzas === true, t: "Separar el dinero del negocio del de la casa" },
    { ok: (ev.diagnostico.indicadores?.autonomiaSinVentasMeses ?? 0) >= s.umbralReservaMeses, t: `Tener ahorrado al menos ${s.umbralReservaMeses} mes de gastos` },
    { ok: (ev.escenarios?.severo.flujoLibre ?? -1) > 0, t: "Ganar algo cada mes aun si le va mal" },
    { ok: !!e.ultimoCreditoMonto, t: "Tener historial de pagos (un crédito anterior pagado)" },
  ];
  const destacados =
    f.decision === "credito_sugerido"
      ? ["emergencia", "capital_trabajo", "agrario"]
      : f.alternativa === "reprogramacion"
        ? ["reprogramacion", "gracia", "refinanciamiento"]
        : ["preparacion"];
  const destacadas = FINANCIAMIENTO.filter((o) => destacados.includes(o.id));
  const otras = FINANCIAMIENTO.filter((o) => !destacados.includes(o.id));
  const Opcion = ({ o, marcada }: { o: (typeof FINANCIAMIENTO)[number]; marcada: boolean }) => (
    <div className={`rounded-xl border p-3 ${marcada ? "border-andino bg-andino-wash" : "border-linea bg-white"}`}>
      <div className="flex flex-wrap items-center gap-2">
        <span className="font-semibold">{o.nombre}</span>
        {o.estadoVerificacion === "pendiente" && <Badge variant="outline">Verificar con la entidad</Badge>}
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
  );
  return (
    <>
      <PageHeader escena="andes"
        vista="financiamiento"
        titulo="¿Cuánto puedo pedir?"
        descripcion={`Una cuota que pueda pagar aunque le vaya mal (de S/ ${s.montoMinimo.toLocaleString("es-PE")} a S/ ${s.topeMaximo.toLocaleString("es-PE")}). Es una simulación.`}
      />
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <div className="grid gap-3">
          <FinanciamientoCard f={f} />
          {f.decision !== "credito_sugerido" && f.decision !== "datos_insuficientes" && (
            <Link href="/mype/calendario" className="rounded-2xl bg-andino p-4 font-semibold text-white shadow-panel hover:bg-andino-dark">
              ¿Igual necesita un préstamo? Vea la cuota según temporada →
            </Link>
          )}
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Para que le aprueben más fácil</CardTitle>
            <CardDescription>Lo que suelen mirar los analistas.</CardDescription>
          </CardHeader>
          <CardContent>
            <ol className="grid gap-2">
              {ruta.map((r) => (
                <li key={r.t} className="flex items-center gap-2 text-[15px]">
                  {r.ok ? <CheckCircle2 className="h-5 w-5 shrink-0 text-semaforo-verde" /> : <Circle className="h-5 w-5 shrink-0 text-tinta-tenue" />}
                  <span className={r.ok ? "" : "text-tinta-suave"}>{r.t}</span>
                </li>
              ))}
            </ol>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2" data-guia="cuota">
          <CardHeader>
            <CardTitle>¿No puede pagar su cuota?</CardTitle>
            <CardDescription>Actúe antes de atrasarse.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 md:grid-cols-3">
            {[
              ["Hable con su entidad antes de la fecha", "Explique qué pasó. Si se atrasa primero, es más difícil negociar y afecta su historial."],
              ["Pida reprogramar o meses de gracia", "Reprogramar cambia fechas o plazo; la gracia da meses sin pagar capital. Pregunte cuánto pagará en total."],
              ["Refinancie solo si es necesario", "Refinanciar crea un nuevo crédito para pagar el anterior. Compare el costo total (TCEA)."],
            ].map(([t, d], i) => (
              <details key={t} className="rounded-xl bg-arena p-3">
                <summary className="flex cursor-pointer list-none items-center gap-3 font-semibold">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-andino text-white">{i + 1}</span>
                  {t}
                </summary>
                <p className="mt-2 text-sm text-tinta-suave">{d}</p>
              </details>
            ))}
            <p className="text-xs text-tinta-tenue md:col-span-3">Robo o extorsión: denuncie o llame al 105.</p>
          </CardContent>
        </Card>

        <details className="rounded-2xl border border-linea bg-white p-5 lg:col-span-2">
          <summary className="cursor-pointer font-display text-lg font-bold">Simular otro monto o plazo</summary>
          <div className="mt-4">
            <SimuladorCredito
              key={`${f.monto}-${f.plazoMeses}-${f.graciaMeses}`}
              inicial={{ monto: f.monto ?? 2000, tea: e.tea ?? s.tea, plazoMeses: f.plazoMeses ?? s.plazoMeses, graciaMeses: f.graciaMeses ?? 0 }}
            />
          </div>
        </details>

        <details className="grid gap-3 rounded-2xl border border-linea bg-white p-5 lg:col-span-2">
          <summary className="cursor-pointer font-display text-lg font-bold">Opciones que le pueden servir</summary>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {destacadas.map((o) => (
              <Opcion key={o.id} o={o} marcada />
            ))}
          </div>
          <details>
            <summary className="cursor-pointer text-sm font-semibold text-andino">Ver todas las opciones ({otras.length} más)</summary>
            <div className="mt-3 grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {otras.map((o) => (
                <Opcion key={o.id} o={o} marcada={false} />
              ))}
            </div>
          </details>
        </details>
      </div>
    </>
  );
}
