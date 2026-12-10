"use client";
import { Phone } from "lucide-react";
import type { Sector } from "@/lib/engine/types";
import { useDatos } from "@/store/useDatos";

export function useCompradores(sector: Sector, provincia?: string) {
  const compradores = useDatos((s) => s.compradores);
  const porSector = compradores.filter((b) => b.sectores.includes(sector));
  const cerca = porSector.filter((b) => !provincia || b.provincias.includes(provincia) || b.provincias.includes("Todas"));
  return cerca.length ? cerca : porSector;
}

export function BuyersList({ sector, provincia }: { sector: Sector; provincia?: string }) {
  const lista = useCompradores(sector, provincia);
  return (
    <ul className="space-y-2">
      {lista.map((b) => (
        <li key={b.id} className="rounded-lg border border-linea bg-white p-2.5 text-sm">
          <div className="font-semibold text-tinta">{b.nombre}</div>
          <div className="text-tinta-suave">
            {b.tipo} · {b.producto}
          </div>
          <div className="text-xs text-tinta-tenue">{b.precioReferencia}</div>
          <div className="mt-1 flex items-center gap-1 text-xs text-andino-dark">
            <Phone className="h-3 w-3" />
            {b.contacto}
          </div>
        </li>
      ))}
    </ul>
  );
}
