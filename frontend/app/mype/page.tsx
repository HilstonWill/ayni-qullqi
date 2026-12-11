"use client";
import { ESCENARIOS } from "@ayni/financial-engine";
import { RotateCcw } from "lucide-react";
import Link from "next/link";
import { MypeChat } from "@/components/chat/MypeChat";
import { SelectorIdioma } from "@/components/chat/SelectorIdioma";
import { CajaChart, FinanciamientoCard } from "@/components/mype/Resultados";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEvaluacionMype } from "@/lib/hooks";
import { useMype } from "@/store/mype";

export default function MypeChatPage() {
  const setPaso = useMype((s) => s.setChatPaso);
  const ev = useEvaluacionMype();
  return (
    <>
      <PageHeader
        vista="mype"
        titulo="Chat de la MYPE"
        descripcion="Simulación estilo WhatsApp: alerta, cinco datos, diagnóstico, recomendaciones y pasaporte PDF. Todo se calcula en este dispositivo."
        acciones={
          <>
            <span data-guia="idioma">
              <SelectorIdioma />
            </span>
            <Button variant="outline" onClick={() => setPaso(0)} data-guia="acciones">
              <RotateCcw /> Reiniciar chat
            </Button>
          </>
        }
      />
      <div className="grid gap-6 lg:grid-cols-[440px_1fr]">
        <div data-guia="chat">
          <MypeChat />
        </div>
        <div className="hidden content-start gap-4 lg:grid">
          {ev.escenarios ? (
            <>
              <Card>
                <CardHeader>
                  <CardTitle>Caja proyectada en {ESCENARIOS.length} escenarios</CardTitle>
                </CardHeader>
                <CardContent>
                  <CajaChart escenarios={ev.escenarios} />
                </CardContent>
              </Card>
              <FinanciamientoCard f={ev.financiamiento} />
              <p className="text-xs text-tinta-tenue">Recalculado en {ev.ms.toFixed(1)} ms en este navegador.</p>
            </>
          ) : (
            <Card>
              <CardContent className="p-6 text-sm text-tinta-suave">
                Complete sus cinco datos en el chat o en <Link className="font-semibold text-andino underline" href="/mype/perfil">Mi perfil</Link> para ver los resultados.
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
