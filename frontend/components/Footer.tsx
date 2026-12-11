import Link from "next/link";
import { Logo } from "@/components/Logo";

export function Footer() {
  return (
    <footer className="mt-16 bg-andino-deep text-white/80 print:hidden">
      <div className="aguayo h-2" />
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo claro />
          <p className="mt-4 max-w-sm text-sm leading-relaxed">
            Prueba de estrés, ruta de financiamiento y pasaporte financiero para la MYPE frente a El Niño y otros riesgos. Prototipo de demostración.
          </p>
          <p className="mt-4 text-xs text-white/55">
            Hackathon MYPE El Niño · Cusco 2026 · Eje 3, Financiamiento.
          </p>
        </div>
        <nav className="grid content-start gap-2 text-sm">
          <span className="mb-1 font-semibold text-white">Vistas</span>
          <Link className="hover:text-white" href="/mype">MYPE · asistente y prueba de estrés</Link>
          <Link className="hover:text-white" href="/caja">Entidad financiera · cartera ficticia</Link>
          <Link className="hover:text-white" href="/estado">Estado · mapa y cobertura</Link>
          <Link className="hover:text-white" href="/demo">Demostración guiada</Link>
        </nav>
        <div className="grid content-start gap-2 text-sm">
          <span className="mb-1 font-semibold text-white">Transparencia</span>
          <Link className="hover:text-white" href="/supuestos">Supuestos y fuentes</Link>
          <Link className="hover:text-white" href="/validacion">Registro de validación</Link>
          <span className="text-xs text-white/55">
            Datos de demostración. Las preaprobaciones son simuladas y no constituyen una oferta de crédito. Los datos de la MYPE se calculan y
            guardan solo en su navegador.
          </span>
        </div>
      </div>
    </footer>
  );
}
