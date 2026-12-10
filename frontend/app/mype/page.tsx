"use client";
import { Lock, RotateCcw, Trash2, UserRound } from "lucide-react";
import { MypeChat } from "@/components/chat/MypeChat";
import { SelectorIdioma } from "@/components/chat/SelectorIdioma";
import { NivelBadge } from "@/components/Nivel";
import { PageHeader } from "@/components/PageHeader";
import { DownloadReportButton } from "@/components/report/DownloadReportButton";
import { CashRunwayChart } from "@/components/stress/CashRunwayChart";
import { InputsForm } from "@/components/stress/InputsForm";
import { Recommendation } from "@/components/stress/Recommendation";
import { ScenarioCards } from "@/components/stress/ScenarioCards";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { ChatPaso } from "@/lib/chat/script";
import { useResultadoMype, useSupuestos } from "@/lib/hooks";
import { useAyni } from "@/store/useAyni";

export default function MypePage() {
  const entrada = useAyni((s) => s.entrada);
  const consentimiento = useAyni((s) => s.consentimiento);
  const borrarMype = useAyni((s) => s.borrarMype);
  const cargarMypeDemo = useAyni((s) => s.cargarMypeDemo);
  const setChatPaso = useAyni((s) => s.setChatPaso);
  const resultado = useResultadoMype();
  const supuestos = useSupuestos();
  const listo = consentimiento && entrada.ventasMensuales > 0;

  return (
    <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
      <PageHeader
        vista="mype"
        contexto="Vista de la MYPE"
        titulo="Alerta y prueba de estrés El Niño"
        descripcion="El mensaje que recibe la MYPE cuando su distrito entra en alerta y, con sus 5 datos, cuánto puede pedir y cuánto puede pagar."
        acciones={
          <>
            <span data-guia="idioma">
              <SelectorIdioma />
            </span>
            <span data-guia="acciones" className="flex gap-2">
              <Button
                variant="outline"
                onClick={() => {
                  cargarMypeDemo();
                  setChatPaso(ChatPaso.Datos);
                  toast("MYPE de ejemplo cargada", "Reemplazar por los datos de la MYPE de la mesa (fase B).", "info");
                }}
              >
                <UserRound /> MYPE de ejemplo
              </Button>
              <Button variant="outline" onClick={() => setChatPaso(ChatPaso.Alerta)} title="Reiniciar chat" aria-label="Reiniciar chat">
                <RotateCcw />
              </Button>
            </span>
          </>
        }
      />

      <div className="grid gap-8 lg:grid-cols-[400px_minmax(0,1fr)]">
        <div data-guia="chat" className="lg:sticky lg:top-28 lg:self-start">
          <MypeChat />
        </div>

        <section className="space-y-5">
          <div className="rounded-2xl border border-linea bg-white p-5 shadow-panel">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <h2 className="font-display text-xl font-bold text-tinta">Los 5 datos del negocio</h2>
                <p className="mt-1 flex flex-wrap items-center gap-1.5 text-sm text-tinta-suave">
                  {resultado.distrito}, {resultado.provincia} · alerta del distrito <NivelBadge nivel={resultado.nivelDistrito} />
                </p>
              </div>
              <span data-guia="informe">
                <DownloadReportButton disabled={!listo} />
              </span>
            </div>
            {!consentimiento ? (
              <div className="mt-4 flex items-start gap-3 rounded-xl bg-oro-light p-4 text-sm text-tinta">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-semaforo-ambarTexto" />
                <span>
                  <b>Sus datos solo se usan para esta simulación.</b> Acepte en el chat (Ley 29733) para ingresar los 5 datos, o cargue la MYPE de
                  ejemplo. Se guardan solo en este navegador.
                </span>
              </div>
            ) : (
              <div className="mt-5 hidden lg:block">
                <InputsForm />
              </div>
            )}
          </div>

          {listo ? (
            <>
              <ScenarioCards escenarios={resultado.escenarios} supuestos={supuestos} sector={entrada.sector} />
              <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
                <Recommendation rec={resultado.recomendacion} escenarios={resultado.escenarios} grande />
                <div className="rounded-2xl border border-linea bg-white p-5 shadow-panel">
                  <h3 className="font-display text-lg font-bold text-tinta">¿Cuánto dura su caja?</h3>
                  <p className="mb-3 text-sm text-tinta-suave">Saldo de caja mes a mes durante el próximo año.</p>
                  <CashRunwayChart entrada={entrada} supuestos={supuestos} recomendacion={resultado.recomendacion} />
                </div>
              </div>
            </>
          ) : (
            <div className="rounded-2xl border border-dashed border-linea bg-andino-wash/50 p-8 text-center text-tinta-suave">
              Aquí aparecerán los 3 escenarios, la recomendación y el gráfico de caja en cuanto la MYPE ingrese sus datos.
            </div>
          )}

          <div
            data-guia="privacidad"
            className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-linea bg-white p-4 text-sm text-tinta-suave shadow-panel"
          >
            <span className="flex items-center gap-2">
              <Lock className="h-4 w-4 text-andino" />
              Los datos de esta MYPE están solo en este navegador. No se envían a ningún servidor ni a ninguna IA externa.
            </span>
            <Button
              variant="destructive"
              size="sm"
              onClick={() => {
                borrarMype();
                toast("Datos borrados", "Se eliminaron los datos de esta MYPE del navegador.", "info");
              }}
            >
              <Trash2 /> Borrar datos de esta MYPE
            </Button>
          </div>
        </section>
      </div>
    </main>
  );
}
