"use client";
import { soles } from "@ayni/financial-engine";
import { AlertTriangle, ArrowRight, CheckCircle2, Circle, HandCoins, MessageCircle, PiggyBank, ShieldCheck, ShieldAlert, XCircle, Zap } from "lucide-react";
import Link from "next/link";
import { Escuchar } from "@/components/mype/Escuchar";
import { buttonVariants } from "@/components/ui/button";
import { useEvaluacionMype } from "@/lib/hooks";
import { RIESGO_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useMype } from "@/store/mype";

// Pocas palabras: un color, una frase, tres números y un solo paso.
const ESTADO = {
  verde: { titulo: "Su negocio está bien", texto: "Aguanta aunque le vaya mal.", icono: CheckCircle2, clase: "bg-[#E7F4EC] text-semaforo-verde" },
  ambar: { titulo: "Necesita atención", texto: "Funciona, pero le falta protección.", icono: AlertTriangle, clase: "bg-oro-light text-semaforo-ambarTexto" },
  rojo: { titulo: "Está en riesgo", texto: "Si llega un golpe fuerte, no alcanzaría.", icono: XCircle, clase: "bg-[#FBEAE8] text-semaforo-rojo" },
} as const;

function Cuadro({ icono: I, etiqueta, valor, href, tono = "normal" }: { icono: typeof Zap; etiqueta: string; valor: string; href: string; tono?: "normal" | "bien" | "mal" }) {
  return (
    <Link
      href={href}
      className="revelar group flex items-center gap-4 rounded-2xl border border-linea bg-white p-5 shadow-panel transition hover:-translate-y-0.5 hover:border-andino hover:shadow-lg"
    >
      <span
        className={cn(
          "flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl",
          tono === "bien" ? "bg-[#E7F4EC] text-semaforo-verde" : tono === "mal" ? "bg-[#FBEAE8] text-semaforo-rojo" : "bg-andino-light text-andino",
        )}
      >
        <I className="h-7 w-7" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-medium text-tinta-suave">{etiqueta}</span>
        <span className="tabular block font-display text-2xl font-bold leading-tight sm:text-[28px]">{valor}</span>
      </span>
      <ArrowRight className="h-5 w-5 shrink-0 text-tinta-tenue transition group-hover:translate-x-1 group-hover:text-andino" />
    </Link>
  );
}

export default function ResumenPage() {
  const ev = useEvaluacionMype();
  const nombre = useMype((s) => s.perfil.nombreComercial);
  const riesgo = useMype((s) => s.riesgo);
  const e = useMype((s) => s.entrada);
  const ventas = useMype((s) => s.ventas.length);
  const mesesAlta = useMype((s) => s.perfil.mesesAlta?.length ?? 0);

  if (ev.diagnostico.estado === "incompleto" || !ev.escenarios) {
    return (
      <div className="mx-auto grid max-w-md gap-5 py-10 text-center">
        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl bg-andino-light">
          <MessageCircle className="h-10 w-10 text-andino" />
        </span>
        <h1 className="font-display text-3xl font-bold">Empecemos</h1>
        <p className="text-lg text-tinta-suave">5 preguntas. Si no sabe, diga «no sé».</p>
        <Link href="/mype/asistente" className={cn(buttonVariants({ size: "lg" }), "h-14 text-lg")}>
          Responder <ArrowRight />
        </Link>
      </div>
    );
  }

  const nivel = ev.diagnostico.nivel ?? "ambar";
  const est = ESTADO[nivel];
  const IconoEstado = est.icono;
  const sev = ev.escenarios.severo;
  const nor = ev.escenarios.normal;
  const f = ev.financiamiento;
  const puede = f.decision === "credito_sugerido" && f.monto !== null;
  const aguanta = sev.brecha <= 0;
  const paso = ev.reglas[0];

  // Avance: pequeñas metas para que vuelva y complete.
  const metas = [
    { hecho: true, texto: "Sus 5 datos", href: "/mype/perfil" },
    { hecho: ventas > 0 || e.registraVentas === true, texto: "Anotar ventas", href: "/mype/ventas" },
    { hecho: mesesAlta > 0, texto: "Marcar sus meses buenos", href: "/mype/calendario" },
    { hecho: (e.cajaDisponible ?? 0) >= (e.costosFijosMensuales ?? 0) + (e.cuotaActual ?? 0), texto: "Ahorrar 1 mes de gastos", href: "/mype/asesoramiento" },
  ];
  const hechas = metas.filter((m) => m.hecho).length;

  const textoVoz = `${est.titulo}. ${est.texto} En un mes normal le quedan ${soles(nor.flujoLibre)}. ${
    aguanta ? `Si llega ${RIESGO_LABEL[riesgo]} fuerte, su caja aguanta.` : `Si llega ${RIESGO_LABEL[riesgo]} fuerte, le faltarían ${soles(sev.brecha)}.`
  } ${puede ? `Podría pedir hasta ${soles(f.monto)}.` : "Hoy no conviene pedir un préstamo."}${paso ? ` Su próximo paso: ${paso.titulo}.` : ""}`;

  return (
    <div className="mx-auto grid max-w-3xl gap-5">
      <section className={cn("rounded-3xl p-6 sm:p-8", est.clase)} data-guia="estado">
        <div className="flex items-start gap-4">
          <IconoEstado className="h-14 w-14 shrink-0 sm:h-16 sm:w-16" strokeWidth={2.2} />
          <div className="min-w-0 flex-1">
            <div className="truncate text-sm font-semibold opacity-80">{nombre || "Mi negocio"}</div>
            <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl">{est.titulo}</h1>
            <p className="mt-1 text-lg text-tinta">{est.texto}</p>
          </div>
        </div>
        <Escuchar texto={textoVoz} claro className="mt-4" />
      </section>

      <div className="grid gap-3" data-guia="cuadros">
        <Cuadro icono={PiggyBank} etiqueta="Le queda al mes" valor={soles(nor.flujoLibre)} href="/mype/ventas" tono={nor.flujoLibre >= 0 ? "normal" : "mal"} />
        <Cuadro
          icono={aguanta ? ShieldCheck : ShieldAlert}
          etiqueta={`Si llega: ${RIESGO_LABEL[riesgo]}`}
          valor={aguanta ? "Aguanta" : `Faltan ${soles(sev.brecha)}`}
          href="/mype/riesgos"
          tono={aguanta ? "bien" : "mal"}
        />
        <Cuadro icono={HandCoins} etiqueta="Puede pedir" valor={puede ? `Hasta ${soles(f.monto)}` : "Mejor no ahora"} href="/mype/financiamiento" />
      </div>

      {paso && (
        <Link href="/mype/asesoramiento" className="flex items-center gap-4 rounded-2xl bg-andino p-5 text-white shadow-lg transition hover:bg-andino-dark" data-guia="pasos">
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white/15 font-display text-xl font-bold">1</span>
          <span className="flex-1">
            <span className="block text-sm font-semibold text-white/75">Su próximo paso</span>
            <span className="block text-lg font-bold leading-snug">{paso.titulo}</span>
          </span>
          <ArrowRight className="h-6 w-6 shrink-0" />
        </Link>
      )}

      <section className="rounded-2xl border border-linea bg-white p-5 shadow-panel" data-guia="avance">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-display text-lg font-bold">Su avance</h2>
          <span className="text-sm font-semibold text-andino">
            {hechas} de {metas.length}
          </span>
        </div>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-arena">
          <div className="h-full rounded-full bg-andino transition-all duration-700" style={{ width: `${(hechas / metas.length) * 100}%` }} />
        </div>
        <ul className="mt-4 grid gap-2 sm:grid-cols-2">
          {metas.map((m) => (
            <li key={m.texto}>
              <Link href={m.href} className={cn("flex min-h-11 items-center gap-2 rounded-xl px-3 py-2 text-[15px] font-medium transition hover:bg-andino-wash", m.hecho && "text-tinta-suave")}>
                {m.hecho ? <CheckCircle2 className="h-6 w-6 shrink-0 text-semaforo-verde" /> : <Circle className="h-6 w-6 shrink-0 text-tinta-tenue" />}
                <span className={cn(m.hecho && "line-through decoration-tinta-tenue")}>{m.texto}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
