"use client";
import { ArrowDown, ArrowUp, ChevronRight, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { NivelBadge } from "@/components/Nivel";
import { Badge } from "@/components/ui/badge";
import { Select } from "@/components/ui/form";
import { soles } from "@/lib/engine/format";
import type { Nivel } from "@/lib/engine/types";
import type { ClienteEvaluado } from "@/lib/hooks";
import { montoSugerido, NIVEL_COLOR, NIVEL_LABEL, SECTOR_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useAyni } from "@/store/useAyni";

type Orden = "nombre" | "distrito" | "riesgo" | "monto";
const PESO: Record<Nivel, number> = { rojo: 0, ambar: 1, verde: 2 };

/** Barra 100 % de la cartera por resultado de la prueba de estrés. Cada segmento filtra la tabla. */
export function DistribucionSemaforo({
  cartera,
  filtro,
  onFiltro,
}: {
  cartera: ClienteEvaluado[];
  filtro: Nivel | "";
  onFiltro: (n: Nivel | "") => void;
}) {
  const total = cartera.length || 1;
  const conteo: Record<Nivel, number> = { verde: 0, ambar: 0, rojo: 0 };
  for (const c of cartera) conteo[c.recomendacion.nivelGlobal]++;
  const texto: Record<Nivel, string> = { verde: "puede pagar un crédito", ambar: "solo con cambios", rojo: "no prestar" };
  return (
    <div data-guia="distribucion" className="rounded-2xl border border-linea bg-white p-5 shadow-panel">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-display text-lg font-bold text-tinta">
          {Math.round((conteo.verde / total) * 100)} % de la cartera puede pagar un crédito incluso con sequía fuerte
        </h3>
        {filtro && (
          <button onClick={() => onFiltro("")} className="text-sm font-medium text-andino-dark hover:underline">
            Quitar filtro
          </button>
        )}
      </div>
      <div className="mt-4 flex h-9 gap-[2px] overflow-hidden rounded-lg" role="group" aria-label="Distribución por semáforo">
        {(["verde", "ambar", "rojo"] as Nivel[]).map((n) =>
          conteo[n] ? (
            <button
              key={n}
              onClick={() => onFiltro(filtro === n ? "" : n)}
              aria-pressed={filtro === n}
              title={`${NIVEL_LABEL[n]}: ${conteo[n]} clientes`}
              className={cn("relative transition-all duration-500 hover:brightness-110", filtro && filtro !== n && "opacity-30")}
              style={{ width: `${(conteo[n] / total) * 100}%`, background: NIVEL_COLOR[n] }}
            >
              {conteo[n] / total > 0.06 && (
                <span className={cn("absolute inset-0 flex items-center justify-center text-sm font-bold", n === "ambar" ? "text-tinta" : "text-white")}>
                  {conteo[n]}
                </span>
              )}
            </button>
          ) : null,
        )}
      </div>
      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm text-tinta-suave">
        {(["verde", "ambar", "rojo"] as Nivel[]).map((n) => (
          <span key={n} className="inline-flex items-center gap-1.5">
            <span className="h-2.5 w-2.5 rounded-sm" style={{ background: NIVEL_COLOR[n] }} />
            <b className="font-semibold text-tinta">{NIVEL_LABEL[n]}</b> {texto[n]} · {conteo[n]}
          </span>
        ))}
      </div>
    </div>
  );
}

export function PortfolioTable({
  cartera,
  onAbrir,
  maxFilas,
  semaforo,
  onSemaforo,
}: {
  cartera: ClienteEvaluado[];
  onAbrir: (id: string) => void;
  maxFilas?: number;
  semaforo: Nivel | "";
  onSemaforo: (n: Nivel | "") => void;
}) {
  const estados = useAyni((s) => s.estados);
  const [provincia, setProvincia] = useState("");
  const [distrito, setDistrito] = useState("");
  const [busqueda, setBusqueda] = useState("");
  const [orden, setOrden] = useState<{ k: Orden; asc: boolean }>({ k: "riesgo", asc: true });

  const provincias = useMemo(() => [...new Set(cartera.map((c) => c.provincia))].sort(), [cartera]);
  const distritos = useMemo(
    () => [...new Set(cartera.filter((c) => !provincia || c.provincia === provincia).map((c) => c.distrito))].sort(),
    [cartera, provincia],
  );

  const q = busqueda.trim().toLowerCase();
  const filtrada = cartera
    .filter(
      (c) =>
        (!provincia || c.provincia === provincia) &&
        (!distrito || c.distrito === distrito) &&
        (!semaforo || c.recomendacion.nivelGlobal === semaforo) &&
        (!q || c.nombre.toLowerCase().includes(q) || c.distrito.toLowerCase().includes(q)),
    )
    .sort((a, b) => {
      if (a.nuevo !== b.nuevo) return a.nuevo ? -1 : 1;
      const d =
        orden.k === "nombre"
          ? a.nombre.localeCompare(b.nombre)
          : orden.k === "distrito"
            ? a.distrito.localeCompare(b.distrito)
            : orden.k === "monto"
              ? montoSugerido(a.recomendacion) - montoSugerido(b.recomendacion)
              : PESO[a.recomendacion.nivelGlobal] - PESO[b.recomendacion.nivelGlobal] || PESO[a.nivelDistrito] - PESO[b.nivelDistrito];
      return orden.asc ? d : -d;
    });
  const filas = maxFilas ? filtrada.slice(0, maxFilas) : filtrada;

  const Th = ({ k, children, className }: { k?: Orden; children: React.ReactNode; className?: string }) => (
    <th className={cn("px-3 py-2.5 font-medium", className)}>
      {k ? (
        <button
          onClick={() => setOrden((o) => ({ k, asc: o.k === k ? !o.asc : k !== "monto" }))}
          className={cn("inline-flex items-center gap-1 hover:text-tinta", orden.k === k && "text-tinta")}
        >
          {children}
          {orden.k === k && (orden.asc ? <ArrowUp className="h-3 w-3" /> : <ArrowDown className="h-3 w-3" />)}
        </button>
      ) : (
        children
      )}
    </th>
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-linea bg-white shadow-panel">
      <div data-guia="filtros" className="flex flex-wrap items-center gap-2 border-b border-linea p-3">
        <div className="relative min-w-[200px] flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-tinta-tenue" />
          <input
            value={busqueda}
            onChange={(e) => setBusqueda(e.target.value)}
            placeholder="Buscar cliente o distrito"
            aria-label="Buscar cliente o distrito"
            className="h-9 w-full rounded-lg border border-linea bg-white pl-9 pr-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-andino"
          />
        </div>
        <Select value={provincia} onChange={(e) => (setProvincia(e.target.value), setDistrito(""))} aria-label="Provincia" className="h-9 w-40 text-sm">
          <option value="">Todas las provincias</option>
          {provincias.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </Select>
        <Select value={distrito} onChange={(e) => setDistrito(e.target.value)} aria-label="Distrito" className="h-9 w-40 text-sm">
          <option value="">Todos los distritos</option>
          {distritos.map((p) => (
            <option key={p}>{p}</option>
          ))}
        </Select>
        <Select value={semaforo} onChange={(e) => onSemaforo(e.target.value as Nivel | "")} aria-label="Semáforo" className="h-9 w-44 text-sm">
          <option value="">Todo semáforo</option>
          <option value="verde">Verde: pagable</option>
          <option value="ambar">Ámbar: con cambios</option>
          <option value="rojo">Rojo: no prestar</option>
        </Select>
        <span className="ml-auto whitespace-nowrap text-sm text-tinta-tenue">
          {filtrada.length} de {cartera.length}
        </span>
      </div>
      <div data-guia="tabla" className="overflow-x-auto">
        <table className="w-full min-w-[820px] text-sm">
          <thead className="bg-andino-wash text-left text-xs text-tinta-suave">
            <tr>
              <Th k="nombre">Cliente (ficticio)</Th>
              <Th k="distrito">Distrito</Th>
              <Th>Sector</Th>
              <Th>Alerta</Th>
              <Th k="riesgo">Prueba de estrés</Th>
              <Th k="monto" className="text-right">
                Monto sugerido
              </Th>
              <Th>Estado</Th>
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
                  className={cn(
                    "group cursor-pointer border-t border-linea transition-colors hover:bg-andino-wash",
                    c.nuevo && "bg-terracota-light/50 hover:bg-terracota-light",
                  )}
                >
                  <td className="px-3 py-2.5 font-medium text-tinta">
                    <span className="flex items-center gap-2">
                      {c.nuevo && <Badge variant="nueva">NUEVA</Badge>}
                      {c.nombre}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-3 py-2.5">
                    {c.distrito} <span className="text-tinta-tenue">· {c.provincia}</span>
                  </td>
                  <td className="px-3 py-2.5 text-tinta-suave">{SECTOR_LABEL[c.sector]}</td>
                  <td className="px-3 py-2.5">
                    <NivelBadge nivel={c.nivelDistrito} />
                  </td>
                  <td className="px-3 py-2.5">
                    <NivelBadge nivel={c.recomendacion.nivelGlobal} />
                  </td>
                  <td className="tabular whitespace-nowrap px-3 py-2.5 text-right font-semibold text-tinta">
                    {m > 0 ? soles(m) : <span className="text-tinta-tenue">—</span>}
                    {c.recomendacion.nivelGlobal === "ambar" && m > 0 && <span className="block text-[11px] font-normal text-tinta-tenue">puente</span>}
                  </td>
                  <td className="px-3 py-2.5">
                    {est?.tipo === "preaprobado" ? (
                      <Badge variant="verde">Preaprobado</Badge>
                    ) : est?.tipo === "reprogramacion" ? (
                      <Badge variant="ambar">Reprogramación</Badge>
                    ) : (
                      <span className="text-tinta-tenue">Pendiente</span>
                    )}
                  </td>
                  <td className="px-2">
                    <ChevronRight className="h-4 w-4 text-tinta-tenue transition group-hover:translate-x-0.5 group-hover:text-andino" />
                  </td>
                </tr>
              );
            })}
            {filas.length === 0 && (
              <tr>
                <td colSpan={8} className="px-3 py-10 text-center text-tinta-tenue">
                  Ningún cliente coincide con los filtros.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
