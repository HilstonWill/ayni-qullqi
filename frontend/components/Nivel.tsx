"use client";
import { Badge } from "@/components/ui/badge";
import { soles } from "@/lib/engine/format";
import type { Nivel } from "@/lib/engine/types";
import { useNumeroAnimado } from "@/lib/hooks";
import { NIVEL_LABEL } from "@/lib/labels";

export function NivelBadge({ nivel, texto }: { nivel: Nivel; texto?: string }) {
  const icono = nivel === "verde" ? "🟢" : nivel === "ambar" ? "🟡" : "🔴";
  return (
    <Badge variant={nivel}>
      <span aria-hidden>{icono}</span>
      {texto ?? NIVEL_LABEL[nivel]}
    </Badge>
  );
}

/** Monto en soles que se anima al cambiar. */
export function Soles({ valor, className }: { valor: number; className?: string }) {
  const v = useNumeroAnimado(valor);
  return <span className={className}>{soles(v)}</span>;
}

export function Numero({ valor, className, sufijo = "" }: { valor: number; className?: string; sufijo?: string }) {
  const v = useNumeroAnimado(valor);
  return (
    <span className={className}>
      {Math.round(v).toLocaleString("en-US")}
      {sufijo}
    </span>
  );
}
