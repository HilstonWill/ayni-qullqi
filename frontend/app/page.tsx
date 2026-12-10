import { ArrowRight, Building2, Landmark, MessageCircle, Play } from "lucide-react";
import Link from "next/link";
import { LogoIcon } from "@/components/Logo";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const TARJETAS = [
  {
    href: "/mype",
    icono: MessageCircle,
    titulo: "MYPE",
    texto: "Recibe la alerta por WhatsApp en quechua o español, ingresa 5 datos y sabe cuánto puede pedir y pagar.",
    color: "text-andino",
  },
  {
    href: "/caja",
    icono: Landmark,
    titulo: "Caja",
    texto: "El asesor ve su cartera por semáforo y preaprueba créditos a la medida con garantía DU 015-2026.",
    color: "text-terracota",
  },
  {
    href: "/estado",
    icono: Building2,
    titulo: "Estado",
    texto: "Produce y el GORE ven, distrito por distrito, cuántas MYPE están en riesgo y cuántas ya tienen respaldo.",
    color: "text-semaforo-ambar",
  },
];

const PASOS = [
  ["1", "Alerta", "Semáforo de sequía por distrito (SENAMHI, ENFEN, emergencias) → WhatsApp a la MYPE."],
  ["2", "Prueba", "Con 5 datos: meses que aguanta la caja y crédito pagable en 3 escenarios."],
  ["3", "Respaldo", "Crédito de emergencia preaprobado, o venta anticipada a compradores aliados."],
];

export default function Inicio() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <section className="grid items-center gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div>
          <span className="inline-flex items-center gap-2 rounded-full bg-terracota-light px-3 py-1 text-xs font-bold uppercase tracking-wide text-terracota">
            Eje 3 · Financiamiento · Hackathon COREMYPE Cusco 2026
          </span>
          <h1 className="mt-4 font-display text-4xl font-extrabold leading-[1.05] text-stone-900 sm:text-6xl">
            El respaldo llega <span className="text-andino">antes que la sequía</span>.
          </h1>
          <p className="mt-4 max-w-xl text-lg text-stone-700">
            En Cusco, El Niño 2026-2027 llega como sequía. La MYPE pierde ventas, pero su cuota sigue igual. <b>Ayni Qullqi</b> le avisa a
            tiempo, mide cuánto aguanta su caja y le ofrece un crédito que sí puede pagar.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/demo" className={cn(buttonVariants({ size: "lg", variant: "acento" }))}>
              <Play /> Iniciar demo
            </Link>
            <Link href="/mype" className={cn(buttonVariants({ size: "lg", variant: "outline" }))}>
              Probar como MYPE <ArrowRight />
            </Link>
          </div>
        </div>
        <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-sm">
          <div className="mb-4 flex items-center gap-3">
            <LogoIcon className="h-12 w-12" />
            <div className="font-display text-2xl font-extrabold">3 pasos</div>
          </div>
          <ol className="space-y-4">
            {PASOS.map(([n, t, d]) => (
              <li key={n} className="flex gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-andino font-bold text-white">{n}</span>
                <div>
                  <div className="font-display text-lg font-bold">{t}</div>
                  <div className="text-sm text-stone-600">{d}</div>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mt-12 grid gap-4 md:grid-cols-3">
        {TARJETAS.map(({ href, icono: Icono, titulo, texto, color }) => (
          <Link key={href} href={href} className="group rounded-2xl border border-stone-200 bg-white p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
            <Icono className={cn("h-8 w-8", color)} />
            <div className="mt-3 font-display text-2xl font-bold">{titulo}</div>
            <p className="mt-1 text-stone-600">{texto}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-andino group-hover:gap-2">
              Abrir vista <ArrowRight className="h-4 w-4" />
            </span>
          </Link>
        ))}
      </section>

      <p className="mt-10 text-center text-sm text-stone-500">
        Todos los datos son de demostración: clientes, compradores y niveles de alerta son ficticios. Los datos que ingrese una MYPE se quedan en su
        navegador.
      </p>
    </main>
  );
}
