"use client";
import { Handshake, Home, Play } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { GuiaBoton } from "@/components/guia/Guia";
import { Logo } from "@/components/Logo";
import { cn } from "@/lib/utils";
import { useConexion } from "@/store/useConexion";

const VISTAS = [
  { href: "/mype", label: "Mi negocio", icono: Home, activo: (p: string) => p.startsWith("/mype") },
  {
    href: "/aliados",
    label: "Para aliados",
    icono: Handshake,
    activo: (p: string) => ["/aliados", "/caja", "/estado", "/validacion", "/supuestos"].some((x) => p.startsWith(x)),
  },
];

/** Barra superior simple, pensada para el empresario. */
export function TopBar() {
  const path = usePathname() ?? "/";
  const estado = useConexion((s) => s.estado);
  const verificar = useConexion((s) => s.verificar);
  // El estado de la API solo importa en las vistas que la usan (entidad financiera y Estado).
  const vistaConApi = path.startsWith("/caja") || path.startsWith("/estado");
  return (
    <header className="sticky top-0 z-[900] print:hidden">
      <div className="bg-andino-deep px-3 py-1 text-center text-xs text-white/85">Versión de demostración · No otorga créditos reales</div>
      {vistaConApi && estado === "local" && (
        <div className="bg-oro-light px-3 py-1 text-center text-xs font-medium text-semaforo-ambarTexto">
          Sin conexión con el servidor: se calcula en su equipo.{" "}
          <button className="underline" onClick={() => void verificar()}>
            Reintentar
          </button>
        </div>
      )}
      <div className="border-b border-linea bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-2 px-3 py-2.5 sm:px-6">
          <Link href="/" aria-label="Inicio" className="mr-auto shrink-0">
            <span className="hidden sm:block">
              <Logo />
            </span>
            <span className="sm:hidden">
              <Logo compacto />
            </span>
          </Link>
          <nav className="flex items-center gap-1">
            {VISTAS.map(({ href, label, icono: I, activo }) => (
              <Link
                key={href}
                href={href}
                aria-label={label}
                className={cn(
                  "inline-flex items-center gap-1.5 whitespace-nowrap rounded-lg px-2.5 py-2 sm:px-3 text-sm font-semibold text-tinta-suave transition hover:bg-andino-wash hover:text-tinta",
                  activo(path) && "bg-andino-light text-andino-dark",
                )}
              >
                <I className="h-4 w-4" />
                <span className={href === "/aliados" ? "hidden sm:inline" : ""}>{label}</span>
              </Link>
            ))}
          </nav>
          <GuiaBoton />
          <Link
            href="/demo"
            className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-terracota px-3 py-2 text-sm font-semibold text-white shadow-panel transition hover:bg-terracota-dark"
          >
            <Play className="h-4 w-4" /> <span className="hidden sm:inline">Demo</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
