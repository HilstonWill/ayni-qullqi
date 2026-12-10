"use client";
import { RotateCcw, Trash2, UserRound } from "lucide-react";
import { MypeChat } from "@/components/chat/MypeChat";
import { DownloadReportButton } from "@/components/report/DownloadReportButton";
import { CashRunwayChart } from "@/components/stress/CashRunwayChart";
import { InputsForm } from "@/components/stress/InputsForm";
import { Recommendation } from "@/components/stress/Recommendation";
import { ScenarioCards } from "@/components/stress/ScenarioCards";
import { NivelBadge } from "@/components/Nivel";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { SelectorIdioma } from "@/components/chat/SelectorIdioma";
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

  return (
    <main className="mx-auto max-w-7xl px-0 py-3 sm:px-6 sm:py-6">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 px-3 sm:px-0">
        <SelectorIdioma />
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              cargarMypeDemo();
              setChatPaso(ChatPaso.Datos);
              toast("MYPE de ejemplo cargada", "Reemplazar por los datos de la MYPE de la mesa (fase B).", "info");
            }}
          >
            <UserRound /> MYPE de ejemplo
          </Button>
          <Button variant="outline" size="sm" onClick={() => setChatPaso(ChatPaso.Alerta)}>
            <RotateCcw /> Reiniciar chat
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[420px_1fr]">
        <MypeChat />

        <section className="space-y-4 px-3 sm:px-0">
          <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h1 className="font-display text-2xl font-bold">Prueba de estrés El Niño</h1>
                <p className="text-sm text-stone-600">
                  {resultado.distrito}, {resultado.provincia} · alerta del distrito <NivelBadge nivel={resultado.nivelDistrito} />
                </p>
              </div>
              <DownloadReportButton disabled={!consentimiento || entrada.ventasMensuales <= 0} />
            </div>
            {!consentimiento ? (
              <p className="mt-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">
                🔒 <b>Sus datos solo se usan para esta simulación.</b> Acepte en el chat (Ley 29733) para ingresar los 5 datos. Se guardan solo en
                este navegador.
              </p>
            ) : (
              <div className="mt-4 hidden lg:block">
                <InputsForm />
              </div>
            )}
          </div>

          {consentimiento && entrada.ventasMensuales > 0 && (
            <>
              <ScenarioCards escenarios={resultado.escenarios} supuestos={supuestos} sector={entrada.sector} />
              <Recommendation rec={resultado.recomendacion} grande />
              <div className="rounded-xl border border-stone-200 bg-white p-4 shadow-sm">
                <div className="mb-2 font-semibold">¿Cuánto dura su caja? (12 meses, con el crédito sugerido)</div>
                <CashRunwayChart entrada={entrada} supuestos={supuestos} recomendacion={resultado.recomendacion} />
              </div>
            </>
          )}

          <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-stone-200 bg-white p-4 text-sm text-stone-600">
            <span>Los datos de esta MYPE están solo en este navegador. No se envían a ningún servidor ni a ninguna IA externa.</span>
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
