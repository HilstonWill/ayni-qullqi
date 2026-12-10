import { ArrowRight, Bell, Building2, Calculator, HandCoins, Landmark, MessageCircle, Play } from "lucide-react";
import Link from "next/link";
import { GuiaBoton } from "@/components/guia/Guia";
import { HeroSimulator } from "@/components/home/HeroSimulator";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PASOS = [
  {
    icono: Bell,
    titulo: "Alerta",
    actor: "MYPE · Estado",
    texto: "Semáforo de sequía por distrito con los avisos de SENAMHI, ENFEN y las declaratorias de emergencia. La MYPE recibe un WhatsApp en quechua o español.",
  },
  {
    icono: Calculator,
    titulo: "Prueba",
    actor: "MYPE · asesor de la Caja",
    texto: "Con 5 datos del negocio: cuántos meses aguanta la caja y qué cuota puede pagar en un año normal, con sequía moderada y con sequía fuerte.",
  },
  {
    icono: HandCoins,
    titulo: "Respaldo",
    actor: "MYPE · Caja",
    texto: "Crédito de emergencia preaprobado a la medida, con garantía del DU 015-2026, o venta anticipada a compradores aliados.",
  },
];

const VISTAS = [
  { href: "/mype", icono: MessageCircle, titulo: "MYPE", texto: "Recibe la alerta, ingresa sus 5 datos y sabe cuánto puede pedir y pagar.", cta: "Abrir el chat" },
  { href: "/caja", icono: Landmark, titulo: "Caja", texto: "El asesor ve su cartera por semáforo y preaprueba créditos con garantía estatal.", cta: "Ver la cartera" },
  { href: "/estado", icono: Building2, titulo: "Estado", texto: "Produce y el GORE ven por distrito cuántas MYPE están en riesgo y cuántas tienen respaldo.", cta: "Ver el mapa" },
];

const CIFRAS = [
  ["95 de 116", "distritos de Cusco en riesgo alto o muy alto de sequía (CENEPRED)"],
  ["5 datos", "bastan para la prueba de estrés del negocio"],
  ["3 escenarios", "normal, sequía moderada y sequía fuerte"],
  ["0 datos", "de la MYPE salen de su teléfono"],
];

export default function Inicio() {
  return (
    <main>
      <section className="relative overflow-hidden bg-andino-deep text-white">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.07]"
          style={{ backgroundImage: "radial-gradient(#fff 1px, transparent 1px)", backgroundSize: "22px 22px" }}
        />
        <div className="relative mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:py-16">
          <div data-guia="hero">
            <div className="mb-5 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-white/10 px-3 py-1 text-sm font-medium text-white/90">Hackathon COREMYPE Cusco 2026 · Eje Financiamiento</span>
              <GuiaBoton vista="inicio" />
            </div>
            <h1 className="font-display text-[clamp(2.4rem,5.5vw,4.2rem)] font-bold leading-[1.04]">El respaldo llega antes que la sequía.</h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-white/80">
              En Cusco, El Niño 2026-2027 llega como sequía. La MYPE pierde ventas, pero su cuota sigue igual. Ayni Qullqi le avisa a tiempo, mide
              cuánto aguanta su caja y le ofrece un crédito que sí puede pagar.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/demo" className={cn(buttonVariants({ size: "lg", variant: "acento" }))}>
                <Play /> Iniciar demo
              </Link>
              <Link href="/mype" className={cn(buttonVariants({ size: "lg" }), "bg-white text-andino-deep hover:bg-white/90")}>
                Probar como MYPE <ArrowRight />
              </Link>
            </div>
          </div>
          <HeroSimulator />
        </div>
        <div className="aguayo h-2" />
      </section>

      <section className="border-b border-linea bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-px overflow-hidden px-4 sm:px-6 lg:grid-cols-4">
          {CIFRAS.map(([n, t]) => (
            <div key={n} className="py-6 pr-4">
              <div className="font-display text-2xl font-bold text-andino-dark sm:text-3xl">{n}</div>
              <div className="mt-1 text-sm leading-snug text-tinta-suave">{t}</div>
            </div>
          ))}
        </div>
      </section>

      <section data-guia="como-funciona" className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
        <h2 className="max-w-2xl font-display text-3xl font-bold leading-tight text-tinta sm:text-4xl">Tres pasos, de la alerta oficial al crédito pagable</h2>
        <ol className="relative mt-10 grid gap-6 md:grid-cols-3">
          <span className="absolute left-0 right-0 top-6 hidden h-px bg-linea md:block" aria-hidden />
          {PASOS.map(({ icono: Icono, titulo, actor, texto }, i) => (
            <li key={titulo} className="relative">
              <div className="flex items-center gap-3">
                <span className="relative z-10 flex h-12 w-12 items-center justify-center rounded-2xl bg-andino text-white shadow-alza">
                  <Icono className="h-5 w-5" />
                </span>
                <span className="text-sm font-medium text-terracota">Paso {i + 1}</span>
              </div>
              <h3 className="mt-4 font-display text-xl font-bold text-tinta">{titulo}</h3>
              <div className="mt-0.5 text-sm font-medium text-tinta-tenue">{actor}</div>
              <p className="mt-2 leading-relaxed text-tinta-suave">{texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-andino-wash">
        <div data-guia="vistas" className="mx-auto grid max-w-7xl gap-4 px-4 py-14 sm:px-6 md:grid-cols-3">
          {VISTAS.map(({ href, icono: Icono, titulo, texto, cta }) => (
            <Link
              key={href}
              href={href}
              className="group flex flex-col rounded-2xl border border-linea bg-white p-6 shadow-panel transition hover:-translate-y-1 hover:border-andino/40 hover:shadow-alza"
            >
              <Icono className="h-8 w-8 text-andino" />
              <div className="mt-4 font-display text-2xl font-bold text-tinta">{titulo}</div>
              <p className="mt-1 flex-1 text-tinta-suave">{texto}</p>
              <span className="mt-5 inline-flex items-center gap-1 text-sm font-semibold text-andino-dark transition-all group-hover:gap-2">
                {cta} <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          ))}
        </div>
      </section>
    </main>
  );
}
