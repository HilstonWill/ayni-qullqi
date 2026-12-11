"use client";
import { BookOpen, HandCoins, Home, NotebookPen, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

/** Menú del empresario: pocas secciones con nombres simples. Las sub-páginas solo aparecen dentro de su sección. */
interface Grupo {
  label: string;
  icono: LucideIcon;
  rutas: Array<{ href: string; label: string }>;
}

export const GRUPOS_MYPE: Grupo[] = [
  {
    label: "Inicio",
    icono: Home,
    rutas: [
      { href: "/mype", label: "Resumen" },
      { href: "/mype/dashboard", label: "Gráficos" },
      { href: "/mype/diagnostico", label: "Por qué este color" },
    ],
  },
  {
    label: "Mis números",
    icono: NotebookPen,
    rutas: [
      { href: "/mype/perfil", label: "Mis datos" },
      { href: "/mype/asistente", label: "Chat" },
      { href: "/mype/ventas", label: "Ventas" },
      { href: "/mype/gastos", label: "Gastos" },
      { href: "/mype/balance", label: "Lo que tengo" },
    ],
  },
  {
    label: "Si pasa algo",
    icono: Zap,
    rutas: [
      { href: "/mype/riesgos", label: "Problemas" },
      { href: "/mype/seguros", label: "Seguros" },
    ],
  },
  {
    label: "Préstamo",
    icono: HandCoins,
    rutas: [
      { href: "/mype/financiamiento", label: "Cuánto pedir" },
      { href: "/mype/calendario", label: "Calendario" },
      { href: "/mype/pasaporte", label: "Mi carpeta" },
    ],
  },
  {
    label: "Consejos",
    icono: BookOpen,
    rutas: [
      { href: "/mype/asesoramiento", label: "Consejos" },
      { href: "/mype/formalizacion", label: "Formalizarme" },
    ],
  },
];

/** Compatibilidad: lista plana de rutas. */
export const SECCIONES_MYPE = GRUPOS_MYPE.flatMap((g) => g.rutas);

const activa = (path: string, href: string) => (href === "/mype" ? path === "/mype" : path.startsWith(href));

export function MypeNav() {
  const path = usePathname() ?? "/mype";
  const grupo = GRUPOS_MYPE.find((g) => g.rutas.some((r) => activa(path, r.href))) ?? GRUPOS_MYPE[0]!;
  const activo = useRef<HTMLAnchorElement>(null);
  // En celular el menú se desliza: deja visible la sección actual.
  useEffect(() => {
    const el = activo.current;
    const nav = el?.parentElement;
    if (el && nav) nav.scrollLeft = el.offsetLeft - (nav.clientWidth - el.clientWidth) / 2;
  }, [grupo]);
  return (
    <div className="grid gap-2 print:hidden">
      <nav aria-label="Secciones" className="-mx-1 hidden gap-1 overflow-x-auto px-1 pb-1 sm:flex" data-guia="secciones">
        {GRUPOS_MYPE.map((g) => {
          const on = g === grupo;
          const I = g.icono;
          return (
            <Link
              key={g.label}
              ref={on ? activo : undefined}
              href={g.rutas[0]!.href}
              aria-current={on ? "page" : undefined}
              className={cn(
                "inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-xl px-4 py-2 text-[15px] font-semibold transition",
                on ? "bg-andino text-white shadow-panel" : "text-tinta-suave hover:bg-andino-wash hover:text-tinta",
              )}
            >
              <I className="h-5 w-5" aria-hidden />
              {g.label}
            </Link>
          );
        })}
      </nav>
      <nav
        id="barra-mype"
        aria-label="Secciones"
        className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-linea bg-white/95 pb-[env(safe-area-inset-bottom)] shadow-[0_-4px_16px_rgba(15,23,42,0.08)] backdrop-blur sm:hidden"
      >
        {GRUPOS_MYPE.map((g) => {
          const on = g === grupo;
          const I = g.icono;
          return (
            <Link
              key={g.label}
              href={g.rutas[0]!.href}
              aria-current={on ? "page" : undefined}
              className={cn("flex min-h-16 flex-col items-center justify-center gap-1 text-[11px] font-semibold leading-none", on ? "text-andino" : "text-tinta-suave")}
            >
              <span className={cn("flex h-8 w-12 items-center justify-center rounded-full transition", on && "bg-andino-light")}>
                <I className="h-6 w-6" aria-hidden />
              </span>
              {g.label}
            </Link>
          );
        })}
      </nav>
      {grupo.rutas.length > 1 && (
        <nav aria-label={`Páginas de ${grupo.label}`} className="-mx-1 flex items-center gap-2 overflow-x-auto px-1 pb-1">
          <span className="shrink-0 text-[13px] font-semibold text-tinta-tenue">En {grupo.label}:</span>
          {grupo.rutas.map((r) => {
            const on = activa(path, r.href);
            return (
              <Link
                key={r.href}
                href={r.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-[15px] font-semibold transition",
                  on ? "border-andino bg-andino-light text-andino-dark" : "border-linea bg-white text-tinta-suave hover:text-tinta",
                )}
              >
                {r.label}
              </Link>
            );
          })}
        </nav>
      )}
    </div>
  );
}
