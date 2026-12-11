"use client";
import { BookOpen, FolderOpen, HandCoins, Home, NotebookPen, UserRound, Zap } from "lucide-react";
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
    label: "Mi negocio",
    icono: Home,
    rutas: [
      { href: "/mype", label: "Resumen" },
      { href: "/mype/dashboard", label: "Gráficos" },
      { href: "/mype/diagnostico", label: "Semáforo explicado" },
    ],
  },
  {
    label: "Mis datos",
    icono: UserRound,
    rutas: [
      { href: "/mype/perfil", label: "Mis datos" },
      { href: "/mype/asistente", label: "Asistente (chat)" },
    ],
  },
  {
    label: "Mis cuentas",
    icono: NotebookPen,
    rutas: [
      { href: "/mype/ventas", label: "Entradas (ventas)" },
      { href: "/mype/gastos", label: "Salidas (gastos)" },
      { href: "/mype/balance", label: "Lo que tengo y lo que debo" },
    ],
  },
  { label: "¿Y si pasa algo?", icono: Zap, rutas: [{ href: "/mype/riesgos", label: "Riesgos" }] },
  {
    label: "Financiamiento",
    icono: HandCoins,
    rutas: [
      { href: "/mype/financiamiento", label: "Cuánto puedo pedir" },
      { href: "/mype/calendario", label: "Calendario de pagos" },
      { href: "/mype/seguros", label: "Seguros" },
    ],
  },
  { label: "Mi carpeta", icono: FolderOpen, rutas: [{ href: "/mype/pasaporte", label: "Mi carpeta" }] },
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
      <nav aria-label="Secciones" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1" data-guia="secciones">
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
      {grupo.rutas.length > 1 && (
        <nav aria-label={`Páginas de ${grupo.label}`} className="-mx-1 flex gap-1 overflow-x-auto border-b border-linea px-1">
          {grupo.rutas.map((r) => {
            const on = activa(path, r.href);
            return (
              <Link
                key={r.href}
                href={r.href}
                aria-current={on ? "page" : undefined}
                className={cn("-mb-px shrink-0 whitespace-nowrap border-b-2 px-3 py-2 text-sm font-medium", on ? "border-andino text-andino-dark" : "border-transparent text-tinta-suave hover:text-tinta")}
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
