"use client";
import { FileDown, Loader2 } from "lucide-react";
import { useState } from "react";
import { Button, type ButtonProps } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { useResultadoMype, useSupuestos } from "@/lib/hooks";
import { descargarArchivo, fechaLarga } from "@/lib/utils";
import { useAyni } from "@/store/useAyni";

/** Genera el PDF en el navegador. Si @react-pdf falla, usa window.print() como respaldo. */
export function useDescargarInforme() {
  const [generando, setGenerando] = useState(false);
  const resultado = useResultadoMype();
  const supuestos = useSupuestos();
  const entrada = useAyni((s) => s.entrada);
  const nombre = useAyni((s) => s.nombreMype);

  const descargar = async () => {
    setGenerando(true);
    try {
      const [{ pdf }, { ReportPdf }] = await Promise.all([import("@react-pdf/renderer"), import("./ReportPdf")]);
      const blob = await pdf(
        <ReportPdf
          d={{
            nombre: nombre || "MYPE de la mesa",
            distrito: resultado.distrito,
            provincia: resultado.provincia,
            nivelDistrito: resultado.nivelDistrito,
            entrada,
            resultado,
            supuestos,
            fecha: fechaLarga(),
          }}
        />,
      ).toBlob();
      descargarArchivo(`informe-ayni-qullqi-${(nombre || "mype").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.pdf`, blob);
      toast("Informe descargado", "PDF con datos, supuestos, fuentes y recomendación.");
    } catch (err) {
      console.error(err);
      toast("Usando impresión del navegador", "Elija «Guardar como PDF».", "info");
      window.print();
    } finally {
      setGenerando(false);
    }
  };
  return { descargar, generando };
}

export function DownloadReportButton(props: ButtonProps) {
  const { descargar, generando } = useDescargarInforme();
  return (
    <Button variant="outline" onClick={descargar} disabled={generando} {...props}>
      {generando ? <Loader2 className="animate-spin" /> : <FileDown />}
      Descargar informe PDF
    </Button>
  );
}
