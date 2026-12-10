"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/Logo";
import { API_URL } from "@/lib/api";
import { cn } from "@/lib/utils";
import { useDatos } from "@/store/useDatos";

const VISTAS = [
  { href: "/mype", label: "MYPE" },
  { href: "/caja", label: "Caja" },
  { href: "/estado", label: "Estado" },
  { href: "/validacion", label: "Validación" },
  { href: "/supuestos", label: "Supuestos" },
  { href: "/demo", label: "▶ Demo" },
];

export function TopBar() {
  const path = usePathname();
  const origen = useDatos((s) => s.origen);
  return (
    <header className="sticky top-0 z-[900] print:hidden">
      <div className="bg-stone-900 px-3 py-1 text-center text-[11px] font-bold uppercase tracking-wider text-amber-300 sm:text-xs">
        Datos de demostración · No son decisiones crediticias reales.
      </div>
      <div className="border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl items-center gap-3 px-3 py-2 sm:px-6">
          <Link href="/" aria-label="Inicio" className="shrink-0">
            <Logo />
          </Link>
          <nav className="-mx-1 flex flex-1 items-center gap-1 overflow-x-auto px-1 sm:justify-end">
            {VISTAS.map((v) => (
              <Link
                key={v.href}
                href={v.href}
                className={cn(
                  "whitespace-nowrap rounded-lg px-3 py-2 text-sm font-semibold text-stone-700 hover:bg-stone-100",
                  path?.startsWith(v.href) && "bg-andino-light text-andino-dark",
                  v.href === "/demo" && "text-terracota",
                )}
              >
                {v.label}
              </Link>
            ))}
          </nav>
          <span
            title={
              origen === "api"
                ? `Conectado al backend: ${API_URL}`
                : origen === "cargando"
                  ? "Conectando con el backend…"
                  : "Modo local: datos de /data (sin backend)"
            }
            className={cn(
              "hidden shrink-0 items-center gap-1.5 rounded-full border px-2 py-1 text-xs font-medium md:inline-flex",
              origen === "api" ? "border-green-200 text-green-700" : "border-stone-200 text-stone-500",
            )}
          >
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                origen === "api" ? "bg-green-500" : origen === "cargando" ? "animate-pulse bg-amber-400" : "bg-stone-400",
              )}
            />
            {origen === "api" ? "API" : origen === "cargando" ? "API…" : "Local"}
          </span>
        </div>
      </div>
    </header>
  );
}
