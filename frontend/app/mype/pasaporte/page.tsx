"use client";
import { FileDown, Loader2, Printer } from "lucide-react";
import { DiagnosticoPanel, FinanciamientoCard } from "@/components/mype/Resultados";
import { PageHeader } from "@/components/PageHeader";
import { usePasaporte } from "@/components/report/usePasaporte";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEvaluacionMype } from "@/lib/hooks";
import { useMype } from "@/store/mype";

export default function PasaportePage() {
  const ev = useEvaluacionMype();
  const { descargar, imprimir, generando } = usePasaporte();
  const sensibles = useMype((s) => s.riesgosSensibles);
  const incluir = useMype((s) => s.incluirSensiblesEnPdf);
  const setIncluir = useMype((s) => s.setIncluirSensibles);
  return (
    <>
      <PageHeader
        vista="pasaporte"
        titulo="Pasaporte financiero"
        descripcion="Documento PDF generado en este dispositivo: perfil, indicadores, tres escenarios, brecha, recomendaciones y supuestos. Sin URL pública ni QR."
        acciones={
          <>
            <Button onClick={descargar} disabled={generando} data-guia="descargar">
              {generando ? <Loader2 className="animate-spin" /> : <FileDown />} Descargar PDF
            </Button>
            <Button variant="outline" onClick={imprimir} disabled={generando}>
              <Printer /> Imprimir
            </Button>
          </>
        }
      />
      <div className="grid gap-5 lg:grid-cols-[1fr_360px]">
        <div className="grid content-start gap-5">
          <Card>
            <CardHeader>
              <CardTitle>Vista previa del contenido</CardTitle>
              <CardDescription>Información declarada y orientativa. No es certificación ni aprobación crediticia.</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <DiagnosticoPanel d={ev.diagnostico} compacto />
              <FinanciamientoCard f={ev.financiamiento} />
            </CardContent>
          </Card>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Privacidad</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <p>El PDF se crea en su navegador. No se sube a ningún servidor y el código del documento no enlaza a sus datos.</p>
            {sensibles.length > 0 ? (
              <label className="inline-flex items-start gap-2">
                <input type="checkbox" className="mt-1 h-4 w-4 accent-andino" checked={incluir} onChange={(e) => setIncluir(e.target.checked)} />
                Incluir los riesgos sensibles que declaré (por defecto se excluyen).
              </label>
            ) : (
              <p className="text-tinta-suave">No declaró riesgos sensibles.</p>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
