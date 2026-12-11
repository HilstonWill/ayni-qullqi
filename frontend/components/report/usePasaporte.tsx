"use client";
import { useState } from "react";
import { toast } from "@/components/ui/toast";
import { useEvaluacionMype } from "@/lib/hooks";
import { descargarArchivo, fechaLarga } from "@/lib/utils";
import { mypeActivo } from "@/store/mype";
import { useModo } from "@/store/useModo";

/** Código local aleatorio (no identifica a la MYPE ni enlaza a datos). */
function codigoLocal(): string {
  const a = new Uint8Array(4);
  crypto.getRandomValues(a);
  const hex = Array.from(a, (b) => b.toString(16).padStart(2, "0")).join("").toUpperCase();
  return `AQ-${hex.slice(0, 4)}-${hex.slice(4)}`;
}

/** Genera el PDF en el navegador. Si @react-pdf falla, usa window.print() como respaldo. */
export function usePasaporte() {
  const [generando, setGenerando] = useState(false);
  const ev = useEvaluacionMype();
  const modo = useModo((s) => s.modo);

  const crearBlob = async (): Promise<Blob> => {
    const [{ pdf }, { PasaportePdf }] = await Promise.all([import("@react-pdf/renderer"), import("./PasaportePdf")]);
    const mype = mypeActivo();
    return pdf(
      <PasaportePdf
        d={{ codigo: codigoLocal(), fecha: fechaLarga(), mype, ev, distrito: ev.alerta.distrito, provincia: ev.alerta.provincia, origen: modo }}
      />,
    ).toBlob();
  };

  const descargar = async () => {
    setGenerando(true);
    try {
      const blob = await crearBlob();
      descargarArchivo(`pasaporte-ayni-qullqi-${new Date().toISOString().slice(0, 10)}.pdf`, blob);
      toast("Pasaporte descargado", "Generado en este dispositivo. No se subió a ningún servidor.");
    } catch (err) {
      console.error(err);
      toast("Usando impresión del navegador", "Elija «Guardar como PDF».", "info");
      window.print();
    } finally {
      setGenerando(false);
    }
  };

  const imprimir = async () => {
    setGenerando(true);
    try {
      const url = URL.createObjectURL(await crearBlob());
      const w = window.open(url, "_blank", "noopener");
      if (!w) window.print();
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch {
      window.print();
    } finally {
      setGenerando(false);
    }
  };

  return { descargar, imprimir, generando };
}
