import { ArrowRight, Building2, Calculator, FileText, Landmark, Lock, MessageCircle, Play, Route, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { GuiaBoton } from "@/components/guia/Guia";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const BENEFICIOS = [
  { icono: Calculator, titulo: "Prueba de estrés", texto: "Con 5 datos: cuánto aguanta la caja en un escenario normal, moderado y severo, y cuánto dinero faltaría (brecha)." },
  { icono: Route, titulo: "Ruta de financiamiento", texto: "Primero la capacidad de pago. Si el escenario severo no alcanza, se sugiere recuperación o reprogramación, no más deuda." },
  { icono: FileText, titulo: "Pasaporte financiero", texto: "Un PDF ordenado para conversar con una entidad, generado en su dispositivo." },
  { icono: ShieldCheck, titulo: "Varios riesgos", texto: "El Niño, sequía, heladas, huaicos, bloqueos de vías, caída de turismo, robo y más, con supuestos editables." },
];

const PERFILES = [
  { href: "/mype", icono: MessageCircle, titulo: "MYPE", texto: "Asistente, registros, diagnóstico, riesgos, financiamiento y pasaporte. Formal o informal.", cta: "Entrar como MYPE" },
  { href: "/caja", icono: Landmark, titulo: "Entidad financiera", texto: "Cartera ficticia de 36 clientes con escenarios y preaprobación o reprogramación simuladas.", cta: "Ver la cartera" },
  { href: "/estado", icono: Building2, titulo: "Estado", texto: "Mapa de distritos con alerta ficticia, vulnerabilidad, brecha y cobertura simulada.", cta: "Ver el mapa" },
];

export default function Inicio() {
  return (
    <main>
      <section className="relative overflow-hidden bg-andino-deep text-white">
        <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "22px 22px" }} />
        <div className="relative mx-auto max-w-5xl px-4 py-14 sm:px-6 lg:py-20" data-guia="hero">
          <div className="mb-5 flex flex-wrap items-center gap-3">
            <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-white/90">Hackathon MYPE El Niño · Cusco 2026 · Eje 3: Financiamiento</span>
            <GuiaBoton vista="inicio" />
          </div>
          <h1 className="font-display text-[clamp(2.3rem,5.2vw,4rem)] font-bold leading-[1.05]">Saber cuánto aguanta su negocio antes de que llegue el golpe.</h1>
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-white/80">
            Ayni Qullqi ayuda a la MYPE a medir su caja frente a El Niño y otros riesgos, y a elegir un financiamiento que pueda pagar. Es un prototipo
            de demostración: los datos de cartera, alertas y decisiones son ficticios.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link href="/demo" className={cn(buttonVariants({ size: "lg", variant: "acento" }))}>
              <Play /> Iniciar demo (6 pasos)
            </Link>
            <Link href="/mype" className={cn(buttonVariants({ size: "lg" }), "bg-white text-andino-deep hover:bg-white/90")}>
              Probar como MYPE <ArrowRight />
            </Link>
          </div>
        </div>
        <div className="aguayo h-2" />
      </section>

      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-3xl font-bold">Qué hace</h2>
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {BENEFICIOS.map(({ icono: I, titulo, texto }) => (
            <div key={titulo}>
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-andino text-white">
                <I className="h-5 w-5" />
              </span>
              <h3 className="mt-3 font-display text-lg font-bold">{titulo}</h3>
              <p className="mt-1 text-tinta-suave">{texto}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="bg-andino-wash">
        <div data-guia="perfiles" className="mx-auto grid max-w-7xl gap-4 px-4 py-14 sm:px-6 md:grid-cols-3">
          {PERFILES.map(({ href, icono: I, titulo, texto, cta }) => (
            <Link key={href} href={href} className="group flex flex-col rounded-2xl border border-linea bg-white p-6 shadow-panel transition hover:-translate-y-1 hover:border-andino/40 hover:shadow-alza">
              <I className="h-8 w-8 text-andino" />
              <div className="mt-4 font-display text-2xl font-bold">{titulo}</div>
              <p className="mt-1 flex-1 text-tinta-suave">{texto}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-andino-dark group-hover:gap-2">
                {cta} <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      <section data-guia="privacidad" className="mx-auto grid max-w-7xl gap-6 px-4 py-14 sm:px-6 md:grid-cols-[auto_1fr]">
        <Lock className="h-10 w-10 text-andino" />
        <div>
          <h2 className="font-display text-2xl font-bold">Privacidad</h2>
          <ul className="mt-3 grid gap-1.5 text-tinta-suave">
            <li>• Los cálculos de la MYPE se hacen en su navegador. Sus datos nunca se envían a servidores, analítica ni inteligencia artificial externa.</li>
            <li>• En modo privado, nada se guarda salvo que marque «Guardar en este dispositivo»; puede borrarlo todo cuando quiera.</li>
            <li>• La API solo recibe identificadores de clientes ficticios para simular acciones de la entidad.</li>
            <li>• No se otorgan créditos ni se contratan seguros reales.</li>
          </ul>
        </div>
      </section>
    </main>
  );
}
