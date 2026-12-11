"use client";
import { Building2, ClipboardCheck, Landmark, MessageCircle, Play, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { API_URL } from "@/lib/api/client";
import { cn } from "@/lib/utils";
import { useConexion } from "@/store/useConexion";
import { useModo } from "@/store/useModo";

const VISTAS = [
  { href: "/mype", label: "MYPE", icono: MessageCircle },
  { href: "/caja", label: "Caja", icono: Landmark },
  { href: "/estado", label: "Estado", icono: Building2 },
  { href: "/validacion", label: "Validación", icono: ClipboardCheck },
  { href: "/supuestos", label: "Supuestos", icono: SlidersHorizontal },
  { href: "/demo", label: "Demo", icono: Play, movil: true },
];

export function TopBar() {
  const path = usePathname();
  const estado = useConexion((s) => s.estado);
  const verificar = useConexion((s) => s.verificar);
  const modo = useModo((s) => s.modo);
  const TXT = { conectado: "API conectada", verificando: "Conectando…", local: "Respaldo local", sin_api: "Modo local" } as const;
  return (
    <header className="sticky top-0 z-[900] print:hidden">
      <div className="bg-andino-deep px-3 py-1.5 text-center text-xs font-medium text-white/90">
        <span className="mr-1.5 inline-block h-1.5 w-1.5 -translate-y-px rounded-full bg-oro align-middle" />
        Demostración · Datos ficticios u orientativos · No son decisiones crediticias reales ni ofertas.
      </div>
      {estado === "local" && (
        <div className="bg-oro-light px-3 py-1 text-center text-xs font-medium text-semaforo-ambarTexto">
          La API no responde: se usa el motor local (mismos cálculos). Sus datos no se reenvían al reconectar.{" "}
          <button className="underline" onClick={() => void verificar()}>
            Reintentar
          </button>
        </div>
      )}
      <div className="aguayo h-1" />
      <div className="border-b border-linea bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-2.5 sm:px-6">
          <Link href="/" aria-label="Inicio" className="shrink-0">
            <span className="hidden sm:block">
              <Logo />
            </span>
            <span className="sm:hidden">
              <Logo compacto />
            </span>
          </Link>
          <nav className="-mx-1 flex flex-1 items-center gap-0.5 overflow-x-auto px-1 sm:justify-center">
            {VISTAS.map(({ href, label, icono: Icono, movil }) => {
              const activo = path?.startsWith(href);
              return (
                <Link
                  key={href}
                  href={href}
                  className={cn(
                    "inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg px-3 py-2 text-sm font-medium text-tinta-suave transition hover:bg-andino-wash hover:text-tinta",
                    activo && "bg-andino-light font-semibold text-andino-dark",
                    movil && "text-terracota sm:hidden",
                  )}
                >
                  <Icono className="hidden h-4 w-4 md:block" />
                  {label}
                </Link>
              );
            })}
          </nav>
          <span
            title={estado === "conectado" ? `Conectado a ${API_URL}` : estado === "sin_api" ? "Sin API configurada: todo se calcula en el navegador" : TXT[estado]}
            className="hidden shrink-0 items-center gap-1.5 text-xs font-medium text-tinta-tenue lg:inline-flex"
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                estado === "conectado" ? "bg-semaforo-verde" : estado === "verificando" ? "animate-pulse bg-oro" : "bg-tinta-tenue",
              )}
            />
            {TXT[estado]}
            <span className={cn("ml-1 rounded-full px-2 py-0.5 font-semibold", modo === "demo" ? "bg-tinta text-white" : "bg-terracota text-white")}>
              {modo === "demo" ? "Modo demo" : "Modo privado"}
            </span>
          </span>
          <Link
            href="/demo"
            className="hidden shrink-0 items-center gap-1.5 rounded-lg bg-terracota px-3.5 py-2 text-sm font-semibold text-white shadow-panel transition hover:bg-terracota-dark sm:inline-flex"
          >
            <Play className="h-4 w-4" /> Demo
          </Link>
        </div>
      </div>
    </header>
  );
}
