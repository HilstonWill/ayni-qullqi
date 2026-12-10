"use client";
import { ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { NivelBadge } from "@/components/Nivel";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/form";
import { soles } from "@/lib/engine/format";
import type { Nivel } from "@/lib/engine/types";
import type { ClienteEvaluado } from "@/lib/hooks";
import { montoSugerido, SECTOR_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useAyni } from "@/store/useAyni";

export function PortfolioTable({ cartera, onAbrir, maxFilas }: { cartera: ClienteEvaluado[]; onAbrir: (id: string) => void; maxFilas?: number }) {
  const estados = useAyni((s) => s.estados);
  const [provincia, setProvincia] = useState("");
  const [semaforo, setSemaforo] = useState<"" | Nivel>("");
  const [distrito, setDistrito] = useState("");

  const provincias = useMemo(() => [...new Set(cartera.map((c) => c.provincia))].sort(), [cartera]);
  const distritos = useMemo(
    () => [...new Set(cartera.filter((c) => !provincia || c.provincia === provincia).map((c) => c.distrito))].sort(),
    [cartera, provincia],
  );

  const filtrada = cartera.filter(
    (c) =>
      (!provincia || c.provincia === provincia) &&
      (!distrito || c.distrito === distrito) &&
      (!semaforo || c.recomendacion.nivelGlobal === semaforo),
  );
  const filas = maxFilas ? filtrada.slice(0, maxFilas) : filtrada;

  return (
    <div className="rounded-xl border border-stone-200 bg-white shadow-sm">
      <div className="flex flex-wrap items-end gap-2 border-b border-stone-200 p-3">
        <div className="w-40">
          <Select value={provincia} onChange={(e) => (setProvincia(e.target.value), setDistrito(""))} aria-label="Provincia" className="h-9 text-sm">
            <option value="">Todas las provincias</option>
            {provincias.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
        </div>
        <div className="w-40">
          <Select value={distrito} onChange={(e) => setDistrito(e.target.value)} aria-label="Distrito" className="h-9 text-sm">
            <option value="">Todos los distritos</option>
            {distritos.map((p) => (
              <option key={p}>{p}</option>
            ))}
          </Select>
        </div>
        <div className="w-44">
          <Select value={semaforo} onChange={(e) => setSemaforo(e.target.value as Nivel | "")} aria-label="Semáforo" className="h-9 text-sm">
            <option value="">Todo semáforo</option>
            <option value="verde">🟢 Verde: pagable</option>
            <option value="ambar">🟡 Ámbar: con cambios</option>
            <option value="rojo">🔴 Rojo: no prestar</option>
          </Select>
        </div>
        <span className="ml-auto text-sm text-stone-500">
          {filtrada.length} de {cartera.length} clientes
        </span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-sm">
          <thead className="bg-arena text-left text-xs uppercase tracking-wide text-stone-600">
            <tr>
              <th className="px-3 py-2">Cliente (ficticio)</th>
              <th className="px-3 py-2">Distrito</th>
              <th className="px-3 py-2">Sector</th>
              <th className="px-3 py-2">Alerta</th>
              <th className="px-3 py-2">Prueba de estrés</th>
              <th className="px-3 py-2 text-right">Monto sugerido</th>
              <th className="px-3 py-2">Estado</th>
              <th />
            </tr>
          </thead>
          <tbody>
            {filas.map((c) => {
              const est = estados[c.id];
              const m = montoSugerido(c.recomendacion);
              return (
                <tr
                  key={c.id}
                  onClick={() => onAbrir(c.id)}
                  className={cn("cursor-pointer border-t border-stone-100 hover:bg-stone-50", c.nuevo && "bg-terracota-light/60 hover:bg-terracota-light")}
                >
                  <td className="px-3 py-2 font-medium">
                    <span className="flex items-center gap-2">
                      {c.nuevo && <Badge variant="nueva">NUEVA</Badge>}
                      {c.nombre}
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    {c.distrito} <span className="text-stone-400">· {c.provincia}</span>
                  </td>
                  <td className="px-3 py-2">{SECTOR_LABEL[c.sector]}</td>
                  <td className="px-3 py-2">
                    <NivelBadge nivel={c.nivelDistrito} />
                  </td>
                  <td className="px-3 py-2">
                    <NivelBadge nivel={c.recomendacion.nivelGlobal} />
                  </td>
                  <td className="px-3 py-2 text-right font-semibold tabular-nums">
                    {m > 0 ? soles(m) : "—"}
                    {c.recomendacion.nivelGlobal === "ambar" && m > 0 && <span className="block text-[11px] font-normal text-stone-500">puente</span>}
                  </td>
                  <td className="px-3 py-2">
                    {est?.tipo === "preaprobado" ? (
                      <Badge variant="verde">Preaprobado</Badge>
                    ) : est?.tipo === "reprogramacion" ? (
                      <Badge variant="ambar">Reprogramación</Badge>
                    ) : (
                      <span className="text-stone-400">Pendiente</span>
                    )}
                  </td>
                  <td className="px-2">
                    <ChevronRight className="h-4 w-4 text-stone-400" />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
