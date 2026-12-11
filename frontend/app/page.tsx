import { ArrowRight, FileText, HandCoins, Lock, NotebookPen, Play, Zap } from "lucide-react";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PASOS = [
  { icono: NotebookPen, titulo: "Cuente sus números", texto: "Cuánto vende, cuánto gasta y cuánto tiene guardado. 5 preguntas, sin papeles." },
  { icono: Zap, titulo: "Vea qué pasaría", texto: "Si llega una sequía, sube el combustible, falta un proveedor o baja el turismo." },
  { icono: HandCoins, titulo: "Sepa cuánto puede pedir", texto: "Un monto y una cuota que pueda pagar incluso si le va mal. O qué hacer si hoy no conviene." },
  { icono: FileText, titulo: "Lleve su carpeta", texto: "Un PDF ordenado para conversar con la caja, banco o cooperativa." },
];

export default function Inicio() {
  return (
    <main>
      <section className="bg-andino-deep text-white">
        <div className="mx-auto max-w-4xl px-4 py-16 text-center sm:px-6 lg:py-24">
          <h1 className="font-display text-[clamp(2.2rem,5vw,3.6rem)] font-bold leading-[1.08]">¿Cuánto aguanta su negocio si pasa algo?</h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-white/80">
            Ayni Qullqi le ayuda a ordenar sus números, prepararse para la sequía y otros problemas, y saber cuánto financiamiento puede pagar. Gratis, simple
            y sin enviar sus datos a nadie.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/mype" className={cn(buttonVariants({ size: "lg" }), "bg-white text-andino-deep hover:bg-white/90")}>
              Empezar con mi negocio <ArrowRight />
            </Link>
            <Link href="/demo" className={cn(buttonVariants({ size: "lg", variant: "acento" }))}>
              <Play /> Ver demostración
            </Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-14 sm:px-6">
        <h2 className="text-center font-display text-3xl font-bold">Cómo funciona</h2>
        <ol className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {PASOS.map(({ icono: I, titulo, texto }, i) => (
            <li key={titulo} className="text-center">
              <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-andino text-white">
                <I className="h-6 w-6" />
              </span>
              <div className="mt-3 text-sm font-semibold text-terracota">Paso {i + 1}</div>
              <h3 className="font-display text-xl font-bold">{titulo}</h3>
              <p className="mt-1 text-tinta-suave">{texto}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-arena">
        <div className="mx-auto flex max-w-4xl items-start gap-4 px-4 py-10 sm:px-6">
          <Lock className="h-8 w-8 shrink-0 text-andino" />
          <p className="text-tinta-suave">
            <b className="text-tinta">Sus datos son suyos.</b> Los cálculos se hacen en su celular o computadora; no se envían a ningún servidor. Sirve para negocios
            formales e informales. Es una versión de demostración: no otorga créditos ni vende seguros.
          </p>
        </div>
      </section>
    </main>
  );
}
