"use client";
import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toast";
import { useMypeDemo, useMypePrivado } from "@/store/mype";
import { useConexion } from "@/store/useConexion";
import { useDemo } from "@/store/useDemo";
import { useModo } from "@/store/useModo";
import { useSupuestosEditados } from "@/store/useSupuestos";
import { useValidacion } from "@/store/useValidacion";

/**
 * 1) Rehidrata los stores persistidos solo en el cliente (hidratación segura, sin diferencias con el HTML del servidor).
 * 2) Verifica la API de Render; si no responde, la app sigue con el motor local (respaldo inmediato).
 */
export function Providers({ children }: { children: React.ReactNode }) {
  const [listo, setListo] = useState(false);

  useEffect(() => {
    const stores = [useModo, useDemo, useSupuestosEditados, useMypeDemo, useMypePrivado, useValidacion];
    Promise.allSettled(stores.map((s) => Promise.resolve(s.persist.rehydrate()))).finally(() => setListo(true));
    void useConexion.getState().verificar();
    const alVolver = () => void useConexion.getState().verificar();
    window.addEventListener("online", alVolver);
    return () => window.removeEventListener("online", alVolver);
  }, []);

  return (
    <>
      {listo ? children : <div className="flex min-h-[50vh] items-center justify-center text-tinta-tenue">Cargando…</div>}
      <Toaster />
    </>
  );
}
