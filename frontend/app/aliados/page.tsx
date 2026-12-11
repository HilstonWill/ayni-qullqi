import { Building2, ClipboardCheck, Landmark, Play, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { EstadoView } from "@/components/estado/EstadoView";
import { PageHeader } from "@/components/PageHeader";

const VISTAS = [
  { href: "/caja", icono: Landmark, titulo: "Entidad financiera", texto: "Cartera de 36 negocios ficticios: escenarios, preaprobación y reprogramación simuladas." },
  { href: "/estado", icono: Building2, titulo: "Estado", texto: "Mapa de distritos de Cusco con riesgo, brecha y cobertura simulada." },
  { href: "/validacion", icono: ClipboardCheck, titulo: "Validación con empresarios", texto: "Registro de las pruebas con MYPE reales (sin respuestas precargadas)." },
  { href: "/supuestos", icono: SlidersHorizontal, titulo: "Supuestos y fuentes", texto: "Parámetros del cálculo, metodología y estado de verificación de fuentes." },
  { href: "/demo", icono: Play, titulo: "Demostración guiada", texto: "Recorrido de 6 pasos para presentar el proyecto." },
];

export default function AliadosPage() {
  return (
    <main className="mx-auto max-w-5xl px-3 py-8 sm:px-6">
      <PageHeader escena="andes"
        vista="aliados"
        titulo="Para aliados"
        descripcion="Para entidades, gobierno, jurado y equipo."
      />
      <section className="mb-6">
        <EstadoView compacto soloMapa altoMapa={440} />
        <Link href="/estado" className="mt-3 inline-flex min-h-11 items-center rounded-full bg-andino px-5 font-semibold text-white hover:bg-andino-dark">
          Ver el mapa completo →
        </Link>
      </section>
      <div className="grid gap-4 sm:grid-cols-2">
        {VISTAS.map(({ href, icono: I, titulo, texto }) => (
          <Link key={href} href={href} className="flex gap-4 rounded-2xl border border-linea bg-white p-5 shadow-panel transition hover:border-andino/50 hover:shadow-alza">
            <I className="h-8 w-8 shrink-0 text-andino" />
            <span>
              <span className="block font-display text-lg font-bold">{titulo}</span>
              <span className="block text-tinta-suave">{texto}</span>
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
}
