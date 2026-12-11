"use client";
import { usePathname } from "next/navigation";

/**
 * Hace entrar suavemente cada vista al cambiar de página.
 * `seccion`: "mype" anima solo las vistas del empresario (el menú queda quieto); "general" anima el resto.
 */
export function Transicion({ children, seccion }: { children: React.ReactNode; seccion: "mype" | "general" }) {
  const path = usePathname() ?? "/";
  const esMype = path.startsWith("/mype");
  if ((seccion === "general" && esMype) || (seccion === "mype" && !esMype)) return <>{children}</>;
  return (
    <div key={path} className="entrar-pagina">
      {children}
    </div>
  );
}
