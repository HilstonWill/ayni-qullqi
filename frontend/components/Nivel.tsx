"use client";
import { AlertTriangle, CheckCircle2, OctagonAlert } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { soles, type Nivel } from "@ayni/financial-engine";
import { useNumeroAnimado } from "@/lib/hooks";
import { NIVEL_LABEL } from "@/lib/labels";

const ICONO = { verde: CheckCircle2, ambar: AlertTriangle, rojo: OctagonAlert };

/** Estado del semáforo: siempre color + ícono + texto (nunca solo color). */
export function NivelBadge({ nivel, texto }: { nivel: Nivel | null; texto?: string }) {
  if (!nivel) return <Badge variant="outline">{texto ?? "Incompleto"}</Badge>;
  const Icono = ICONO[nivel];
  return (
    <Badge variant={nivel}>
      <Icono className="h-3.5 w-3.5" aria-hidden />
      {texto ?? NIVEL_LABEL[nivel]}
    </Badge>
  );
}

export function NivelIcono({ nivel, className = "h-4 w-4" }: { nivel: Nivel; className?: string }) {
  const Icono = ICONO[nivel];
  const color = nivel === "verde" ? "text-semaforo-verde" : nivel === "ambar" ? "text-semaforo-ambar" : "text-semaforo-rojo";
  return <Icono className={`${className} ${color}`} aria-label={NIVEL_LABEL[nivel]} />;
}

/** Monto en soles que se anima al cambiar. */
export function Soles({ valor, className }: { valor: number; className?: string }) {
  const v = useNumeroAnimado(valor);
  return <span className={`tabular whitespace-nowrap ${className ?? ""}`}>{soles(v)}</span>;
}

export function Numero({ valor, className, sufijo = "" }: { valor: number; className?: string; sufijo?: string }) {
  const v = useNumeroAnimado(valor);
  return (
    <span className={`tabular whitespace-nowrap ${className ?? ""}`}>
      {Math.round(v).toLocaleString("es-PE")}
      {sufijo}
    </span>
  );
}
