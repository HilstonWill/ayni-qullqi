"use client";
import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toast";
import { apiGet, API_URL } from "@/lib/api";
import type { Alerta } from "@/lib/alerts/rules";
import type { Supuestos } from "@/lib/engine/types";
import { useAyni } from "@/store/useAyni";
import { useDatos, type Cliente, type Comprador, type Fuente } from "@/store/useDatos";

/**
 * 1) Rehidrata el estado persistido (localStorage) solo en el cliente, para evitar
 *    diferencias de hidratación con el HTML del servidor.
 * 2) Intenta cargar los datos de referencia desde el backend (Render). Si falla, sigue en modo local.
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [listo, setListo] = useState(false);

  useEffect(() => {
    Promise.resolve(useAyni.persist.rehydrate()).finally(() => setListo(true));
  }, []);

  useEffect(() => {
    if (!API_URL) return;
    const { setDatos } = useDatos.getState();
    setDatos({ origen: "cargando" });
    Promise.all([
      apiGet<{ alertas: Alerta[] }>("/api/alerts", 15000),
      apiGet<{ clientes: Array<Cliente & { recomendacion?: unknown; nivelDistrito?: unknown }> }>("/api/portfolio", 15000),
      apiGet<{ compradores: Comprador[] }>("/api/buyers", 15000),
      apiGet<{ fuentes: Fuente[] }>("/api/sources", 15000),
      apiGet<{ supuestos: Supuestos }>("/api/assumptions", 15000),
    ])
      .then(([a, p, b, f, s]) => {
        // La cartera se evalúa en el navegador con los supuestos vigentes: solo guardamos los datos crudos.
        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const cartera: Cliente[] = p.clientes.map(({ recomendacion, nivelDistrito, ...c }) => c);
        setDatos({ alertas: a.alertas, cartera, compradores: b.compradores, fuentes: f.fuentes, supuestosBase: s.supuestos, origen: "api" });
      })
      .catch(() => setDatos({ origen: "local" }));
  }, []);

  return (
    <>
      {listo ? (
        children
      ) : (
        <div className="flex min-h-[50vh] items-center justify-center text-tinta-tenue">Cargando…</div>
      )}
      <Toaster />
    </>
  );
}
