import Link from "next/link";
import { Logo } from "@/components/Logo";

export function Footer() {
  return (
    <footer className="mt-16 bg-andino-deep text-white/75 print:hidden">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 py-8 text-sm sm:px-6">
        <Logo claro />
        <nav className="flex flex-wrap gap-x-5 gap-y-1">
          <Link className="hover:text-white" href="/mype">Mi negocio</Link>
          <Link className="hover:text-white" href="/aliados">Para aliados</Link>
          <Link className="hover:text-white" href="/supuestos">Cómo calculamos</Link>
        </nav>
        <p className="w-full text-xs text-white/55">
          Hackathon MYPE El Niño · Cusco 2026 · Eje 3, Financiamiento. Demostración: no otorga créditos ni vende seguros. Sus datos se quedan en su equipo.
        </p>
      </div>
    </footer>
  );
}
