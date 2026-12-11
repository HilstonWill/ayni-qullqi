"use client";
import {
  BookOpen,
  FileBadge,
  FileCheck2,
  Gauge,
  HandCoins,
  LayoutDashboard,
  MessageCircle,
  ReceiptText,
  Scale,
  ShieldCheck,
  ShoppingBasket,
  User,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export const SECCIONES_MYPE = [
  { href: "/mype", label: "Chat", icono: MessageCircle },
  { href: "/mype/perfil", label: "Mi perfil", icono: User },
  { href: "/mype/dashboard", label: "Resumen", icono: LayoutDashboard },
  { href: "/mype/ventas", label: "Ventas", icono: ShoppingBasket },
  { href: "/mype/gastos", label: "Gastos", icono: ReceiptText },
  { href: "/mype/balance", label: "Balance", icono: Scale },
  { href: "/mype/diagnostico", label: "Diagnóstico", icono: Gauge },
  { href: "/mype/riesgos", label: "Riesgos", icono: Zap },
  { href: "/mype/financiamiento", label: "Financiamiento", icono: HandCoins },
  { href: "/mype/seguros", label: "Seguros", icono: ShieldCheck },
  { href: "/mype/pasaporte", label: "Pasaporte PDF", icono: FileBadge },
  { href: "/mype/asesoramiento", label: "Consejos", icono: BookOpen },
  { href: "/mype/formalizacion", label: "Formalización", icono: FileCheck2 },
] as const;

export function MypeNav() {
  const path = usePathname();
  return (
    <nav aria-label="Secciones de la MYPE" className="-mx-1 flex gap-1 overflow-x-auto px-1 pb-1 print:hidden" data-guia="secciones">
      {SECCIONES_MYPE.map(({ href, label, icono: Icono }) => {
        const activo = href === "/mype" ? path === "/mype" : path?.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={activo ? "page" : undefined}
            className={cn(
              "inline-flex min-h-10 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-medium transition",
              activo ? "border-andino bg-andino text-white" : "border-linea bg-white text-tinta-suave hover:border-andino/50 hover:text-tinta",
            )}
          >
            <Icono className="h-4 w-4" aria-hidden />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}

