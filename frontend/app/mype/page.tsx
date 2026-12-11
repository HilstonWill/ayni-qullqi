"use client";
import { soles, textoMeses } from "@ayni/financial-engine";
import { ArrowRight, CalendarClock, HandCoins, MessageCircle, PiggyBank, Zap } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { useEvaluacionMype } from "@/lib/hooks";
import { RIESGO_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useMype } from "@/store/mype";

const ESTADO = {
  verde: { titulo: "Su negocio está bien", texto: "Con sus números de hoy, el negocio aguanta incluso un mal escenario.", clase: "bg-[#E7F4EC] text-semaforo-verde", punto: "bg-semaforo-verde" },
  ambar: { titulo: "Su negocio necesita atención", texto: "Hoy funciona, pero le faltan algunas cosas para estar protegido. Vea abajo qué hacer.", clase: "bg-oro-light text-semaforo-ambarTexto", punto: "bg-semaforo-ambar" },
  rojo: { titulo: "Su negocio está en riesgo", texto: "Si llega un golpe fuerte, el dinero no alcanzaría. Hay pasos que puede dar desde hoy.", clase: "bg-[#FBEAE8] text-semaforo-rojo", punto: "bg-semaforo-rojo" },
} as const;

function Tarjeta({ icono: I, titulo, valor, detalle, href, cta }: { icono: typeof Zap; titulo: string; valor: string; detalle: string; href: string; cta: string }) {
  return (
    <div className="flex flex-col rounded-2xl border border-linea bg-white p-5 shadow-panel">
      <div className="flex items-center gap-2 text-sm font-semibold text-tinta-suave">
        <I className="h-5 w-5 text-andino" /> {titulo}
      </div>
      <div className="tabular mt-2 font-display text-3xl font-bold">{valor}</div>
      <p className="mt-1 flex-1 text-[15px] text-tinta-suave">{detalle}</p>
      <Link href={href} className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-andino hover:gap-2">
        {cta} <ArrowRight className="h-4 w-4" />
      </Link>
    </div>
  );
}

export default function ResumenPage() {
  const ev = useEvaluacionMype();
  const nombre = useMype((s) => s.perfil.nombreComercial);
  const riesgo = useMype((s) => s.riesgo);

  if (ev.diagnostico.estado === "incompleto" || !ev.escenarios) {
    return (
      <div className="mx-auto grid max-w-xl gap-4 py-10 text-center">
        <MessageCircle className="mx-auto h-12 w-12 text-andino" />
        <h1 className="font-display text-3xl font-bold">Empecemos con 5 preguntas</h1>
        <p className="text-lg text-tinta-suave">Cuánto vende, cuánto gasta, cuánto paga de cuota y cuánto tiene guardado. Si no sabe un dato, puede responder «no sé».</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link href="/mype/asistente" className={cn(buttonVariants({ size: "lg" }))}>
            Responder con el asistente <ArrowRight />
          </Link>
          <Link href="/mype/perfil" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>
            Llenar un formulario
          </Link>
        </div>
      </div>
    );
  }

  const nivel = ev.diagnostico.nivel ?? "ambar";
  const est = ESTADO[nivel];
  const sev = ev.escenarios.severo;
  const nor = ev.escenarios.normal;
  const f = ev.financiamiento;
  const puede = f.decision === "credito_sugerido" && f.monto !== null;

  return (
    <div className="grid gap-6">
      <section className={cn("rounded-2xl p-6 sm:p-8", est.clase)} data-guia="estado">
        <div className="text-sm font-semibold uppercase tracking-wide opacity-80">{nombre || "Mi negocio"}</div>
        <h1 className="mt-1 flex items-center gap-3 font-display text-3xl font-bold sm:text-4xl">
          <span className={cn("h-4 w-4 shrink-0 rounded-full", est.punto)} aria-hidden />
          {est.titulo}
        </h1>
        <p className="mt-2 max-w-2xl text-lg text-tinta">{est.texto}</p>
      </section>

      <div className="grid gap-4 md:grid-cols-3">
        <Tarjeta
          icono={PiggyBank}
          titulo="En un mes normal le queda"
          valor={soles(nor.flujoLibre)}
          detalle={nor.flujoLibre >= 0 ? "Después de pagar costos, gastos fijos y su cuota." : "Sus gastos son mayores que sus ingresos: revise sus cuentas."}
          href="/mype/ventas"
          cta="Anotar entradas y salidas"
        />
        <Tarjeta
          icono={CalendarClock}
          titulo={`Si llega fuerte: ${RIESGO_LABEL[riesgo]}`}
          valor={sev.brecha > 0 ? `Le faltarían ${soles(sev.brecha)}` : "Su caja aguanta"}
          detalle={
            sev.brecha > 0
              ? `Su dinero alcanzaría para ${textoMeses(sev.autonomiaMeses)}.`
              : sev.flujoLibre >= 0
                ? "Aun en el peor escenario sigue ganando algo cada mes."
                : `Pierde dinero cada mes, pero su ahorro cubre el periodo.`
          }
          href="/mype/riesgos"
          cta="Probar otros riesgos"
        />
        <Tarjeta
          icono={HandCoins}
          titulo="Financiamiento"
          valor={puede ? `Hasta ${soles(f.monto)}` : "Hoy no conviene endeudarse"}
          detalle={puede ? `Cuota aproximada de ${soles(f.cuota)} al mes en ${f.plazoMeses} meses (simulación).` : f.textoSimple}
          href="/mype/financiamiento"
          cta={puede ? "Ver cómo pedirlo" : "Ver alternativas"}
        />
      </div>

      {ev.reglas.length > 0 && (
        <section className="rounded-2xl border border-linea bg-white p-5 shadow-panel" data-guia="pasos">
          <h2 className="font-display text-xl font-bold">Qué hacer ahora</h2>
          <ol className="mt-3 grid gap-3">
            {ev.reglas.slice(0, 3).map((r, i) => (
              <li key={r.id} className="flex gap-3">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-andino text-sm font-bold text-white">{i + 1}</span>
                <div>
                  <div className="font-semibold">{r.titulo}</div>
                  <div className="text-[15px] text-tinta-suave">{r.pasos[0]}</div>
                </div>
              </li>
            ))}
          </ol>
          <Link href="/mype/asesoramiento" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-andino">
            Ver todos los consejos <ArrowRight className="h-4 w-4" />
          </Link>
        </section>
      )}

      <p className="text-center text-sm text-tinta-tenue">
        ¿Cambiaron sus números?{" "}
        <Link href="/mype/perfil" className="font-semibold text-andino underline">
          Actualice sus datos
        </Link>{" "}
        · Para presentar a una entidad:{" "}
        <Link href="/mype/pasaporte" className="font-semibold text-andino underline">
          descargue su carpeta
        </Link>
        .
      </p>
    </div>
  );
}
