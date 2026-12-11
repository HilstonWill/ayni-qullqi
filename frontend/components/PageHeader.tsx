import { GuiaBoton } from "@/components/guia/Guia";
import { Inclinacion, Mosaico, type NombreEscena } from "@/components/inicio/Efectos";
import type { VistaId } from "@/lib/guias";

/** Encabezado común de cada vista: título, descripción, botón de guía (?) y acciones. */
export function PageHeader({
  vista,
  titulo,
  descripcion,
  acciones,
  contexto,
  escena,
}: {
  vista: VistaId;
  titulo: string;
  descripcion?: React.ReactNode;
  acciones?: React.ReactNode;
  contexto?: string;
  /** Ilustración que se arma en fragmentos al lado del título (solo en pantallas medianas o grandes). */
  escena?: NombreEscena;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-linea pb-5">
      {escena && (
        <Inclinacion className="order-last hidden h-28 w-40 shrink-0 md:block lg:h-32 lg:w-48" maximo={14}>
          <Mosaico escena={escena} columnas={3} filas={2} redondeo="1rem" className="h-full w-full" />
        </Inclinacion>
      )}
      <div className="max-w-3xl flex-1">
        {contexto && <div className="mb-1.5 text-sm font-medium text-terracota">{contexto}</div>}
        <h1 className="font-display text-[28px] font-bold leading-[1.1] text-tinta sm:text-[34px]">{titulo}</h1>
        {descripcion && <p className="mt-2 text-[15px] leading-relaxed text-tinta-suave">{descripcion}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {acciones}
        <GuiaBoton vista={vista} />
      </div>
    </div>
  );
}
