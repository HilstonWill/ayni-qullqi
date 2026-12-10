import { GuiaBoton } from "@/components/guia/Guia";
import type { VistaId } from "@/lib/guias";

/** Encabezado común de cada vista: título, descripción, botón de guía (?) y acciones. */
export function PageHeader({
  vista,
  titulo,
  descripcion,
  acciones,
  contexto,
}: {
  vista: VistaId;
  titulo: string;
  descripcion?: React.ReactNode;
  acciones?: React.ReactNode;
  contexto?: string;
}) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4 border-b border-linea pb-5">
      <div className="max-w-3xl">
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
