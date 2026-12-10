"use client";
import { ChevronLeft, ChevronRight, Maximize, RotateCcw } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { CajaDashboard } from "@/components/caja/CajaDashboard";
import { MypeChat } from "@/components/chat/MypeChat";
import { SelectorIdioma } from "@/components/chat/SelectorIdioma";
import { EstadoDashboard, useSimularSequia } from "@/components/estado/EstadoDashboard";
import { DistrictMap } from "@/components/map/DistrictMap";
import { Legend } from "@/components/map/Legend";
import { CashRunwayChart } from "@/components/stress/CashRunwayChart";
import { InputsForm } from "@/components/stress/InputsForm";
import { Recommendation } from "@/components/stress/Recommendation";
import { ScenarioCards } from "@/components/stress/ScenarioCards";
import { Button } from "@/components/ui/button";
import { contarNiveles } from "@/lib/alerts/rules";
import { ChatPaso } from "@/lib/chat/script";
import { useResultadoMype, useSupuestos } from "@/lib/hooks";
import { MES_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { MYPE_DEMO, useAyni } from "@/store/useAyni";
import { useDatos } from "@/store/useDatos";

const PASOS = [
  { titulo: "El Niño llega a Cusco como sequía", quien: "Líder", frase: "«La cuota no espera a la lluvia.»" },
  { titulo: "Llega el WhatsApp a la MYPE", quien: "Ingeniero", frase: "Aviso oficial, en su idioma, en su teléfono." },
  { titulo: "5 datos del negocio, en vivo", quien: "Contador", frase: "Cada número recalcula los 3 escenarios al instante." },
  { titulo: "Semáforo de 3 escenarios + recomendación", quien: "Contador", frase: "Cuánto puede pedir y cuánto puede pagar." },
  { titulo: "La Caja preaprueba", quien: "Administrador", frase: "Garantía DU 015-2026; venta anticipada como alternativa." },
  { titulo: "El Estado ve la cobertura", quien: "Ingeniero + Líder", frase: "El respaldo llega antes que la sequía." },
];

export default function DemoPage() {
  const paso = useAyni((s) => s.demoPaso);
  const setPaso = useAyni((s) => s.setDemoPaso);
  const setMes = useAyni((s) => s.setMes);
  const setChatPaso = useAyni((s) => s.setChatPaso);
  const setUbigeo = useAyni((s) => s.setUbigeoMype);
  const cargarMypeDemo = useAyni((s) => s.cargarMypeDemo);
  const reiniciarDemo = useAyni((s) => s.reiniciarDemo);
  const { simular } = useSimularSequia();
  const [claveChat, setClaveChat] = useState(0);

  // Cada paso deja la vista correcta con los datos ya cargados.
  const entrar = useCallback(
    (p: number) => {
      if (p === 0) {
        setMes("nov");
        setTimeout(() => simular(1400), 900);
      }
      if (p === 1) {
        setMes("ene");
        setUbigeo(MYPE_DEMO.ubigeo);
        setChatPaso(ChatPaso.Alerta);
        setClaveChat((k) => k + 1);
      }
      if (p === 2) {
        setMes("ene");
        cargarMypeDemo();
        setChatPaso(ChatPaso.Datos);
      }
      if (p === 3) {
        cargarMypeDemo();
        setChatPaso(ChatPaso.Resultado);
      }
      if (p >= 4) setMes("ene");
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const ir = useCallback(
    (p: number) => {
      const n = Math.max(0, Math.min(PASOS.length - 1, p));
      setPaso(n);
      entrar(n);
    },
    [entrar, setPaso],
  );

  useEffect(() => {
    entrar(paso);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName;
      if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") return;
      if (e.key === "ArrowRight" || e.key === "PageDown") ir(paso + 1);
      if (e.key === "ArrowLeft" || e.key === "PageUp") ir(paso - 1);
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [paso, ir]);

  const p = PASOS[paso];

  return (
    <main className="mx-auto flex min-h-[calc(100vh-90px)] max-w-[1400px] flex-col px-3 py-3 sm:px-6">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <div className="flex gap-1">
          {PASOS.map((_, i) => (
            <button
              key={i}
              onClick={() => ir(i)}
              aria-label={`Paso ${i + 1}`}
              className={cn(
                "h-8 w-8 rounded-full text-sm font-bold transition",
                i === paso ? "bg-terracota text-white" : i < paso ? "bg-andino text-white" : "bg-stone-200 text-stone-600",
              )}
            >
              {i + 1}
            </button>
          ))}
        </div>
        <div className="mr-auto min-w-0">
          <div className="font-display text-xl font-extrabold leading-tight sm:text-2xl">{p.titulo}</div>
          <div className="text-sm text-stone-600">
            <span className="mr-2 rounded bg-stone-800 px-1.5 py-0.5 text-xs font-bold text-white">{p.quien}</span>
            {p.frase}
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={() => document.documentElement.requestFullscreen?.()}>
          <Maximize /> Pantalla completa
        </Button>
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            reiniciarDemo();
            ir(0);
          }}
        >
          <RotateCcw /> Reiniciar demo
        </Button>
        <Button variant="outline" onClick={() => ir(paso - 1)} disabled={paso === 0}>
          <ChevronLeft /> Anterior
        </Button>
        <Button variant="acento" onClick={() => ir(paso + 1)} disabled={paso === PASOS.length - 1}>
          Siguiente <ChevronRight />
        </Button>
      </div>

      <div key={paso} className="flex-1 animate-aparecer">
        {paso === 0 && <Paso1 />}
        {paso === 1 && <Paso2 claveChat={claveChat} />}
        {paso === 2 && <Paso3 />}
        {paso === 3 && <Paso4 />}
        {paso === 4 && <CajaDashboard maxFilas={9} />}
        {paso === 5 && <Paso6 />}
      </div>
    </main>
  );
}

function Paso1() {
  const mes = useAyni((s) => s.mes);
  const alertas = useDatos((s) => s.alertas);
  const c = contarNiveles(alertas, mes);
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_340px]">
      <DistrictMap mes={mes} alertas={alertas} alto="min(64vh, 620px)" />
      <div className="flex flex-col justify-center gap-4">
        <div className="text-sm font-semibold uppercase tracking-wide text-stone-500">{MES_LABEL[mes]}</div>
        <div className="font-display text-6xl font-extrabold text-semaforo-rojo tabular-nums">
          {c.rojo + c.ambar}
          <span className="text-2xl text-stone-500"> / {alertas.length}</span>
        </div>
        <div className="text-lg text-stone-700">distritos del mapa en alerta de sequía (demo).</div>
        <div className="rounded-xl border border-red-200 bg-red-50 p-4 text-stone-800">
          Escenario CENEPRED/GORE: <b>95 de 116 distritos</b> de Cusco en riesgo alto o muy alto de sequía por El Niño 2026-2027.
        </div>
        <Legend conteo={c} />
      </div>
    </div>
  );
}

function Paso2({ claveChat }: { claveChat: number }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-[420px_1fr]">
      <MypeChat key={claveChat} animarInicio />
      <div className="space-y-4">
        <SelectorIdioma />
        <div className="rounded-xl border border-stone-200 bg-white p-5 text-lg">
          <p>
            Cuando SENAMHI o ENFEN emiten el aviso y el distrito pasa a <b className="text-semaforo-rojo">rojo</b>, Ayni Qullqi envía un WhatsApp a cada
            MYPE del distrito, <b>en quechua o en español</b>, con nota de voz para quien no lee con facilidad.
          </p>
          <p className="mt-3 text-base text-stone-600">En la demo el chat es simulado; en producción: WhatsApp Business API.</p>
        </div>
      </div>
    </div>
  );
}

function Paso3() {
  const r = useResultadoMype();
  const s = useSupuestos();
  const entrada = useAyni((x) => x.entrada);
  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="rounded-xl border border-stone-200 bg-white p-5 shadow-sm">
        <div className="mb-3 font-display text-lg font-bold">
          {MYPE_DEMO.nombre} · {r.distrito}
        </div>
        <InputsForm />
      </div>
      <div className="space-y-3">
        <ScenarioCards escenarios={r.escenarios} supuestos={s} sector={entrada.sector} compacto />
      </div>
    </div>
  );
}

function Paso4() {
  const r = useResultadoMype();
  const s = useSupuestos();
  const entrada = useAyni((x) => x.entrada);
  return (
    <div className="space-y-4">
      <ScenarioCards escenarios={r.escenarios} supuestos={s} sector={entrada.sector} />
      <div className="grid gap-4 lg:grid-cols-2">
        <Recommendation rec={r.recomendacion} grande />
        <div className="rounded-xl border border-stone-200 bg-white p-4">
          <div className="mb-1 font-semibold">Caja proyectada a 12 meses, con el crédito</div>
          <CashRunwayChart entrada={entrada} supuestos={s} recomendacion={r.recomendacion} alto={260} />
        </div>
      </div>
    </div>
  );
}

const ARQ = [
  ["Fuentes oficiales", "SENAMHI · ENFEN · CENEPRED"],
  ["Motor de alertas", "Semáforo por distrito"],
  ["Prueba de estrés", "3 escenarios, 5 datos"],
  ["API de la Caja", "Preaprobación + WhatsApp Business"],
  ["Tablero del Estado", "Cobertura por distrito"],
];

function Paso6() {
  return (
    <div className="space-y-4">
      <EstadoDashboard altoMapa={380} compacto />
      <div className="rounded-xl border border-stone-200 bg-white p-4">
        <div className="mb-3 text-sm font-semibold uppercase tracking-wide text-stone-500">Arquitectura objetivo</div>
        <div className="flex flex-col items-stretch gap-2 md:flex-row md:items-center">
          {ARQ.map(([t, d], i) => (
            <div key={t} className="flex flex-1 items-center gap-2">
              <div className="flex-1 rounded-lg border-2 border-andino/40 bg-andino-light px-3 py-2 text-center">
                <div className="font-display font-bold text-andino-dark">{t}</div>
                <div className="text-xs text-stone-600">{d}</div>
              </div>
              {i < ARQ.length - 1 && <ChevronRight className="hidden h-6 w-6 shrink-0 text-terracota md:block" />}
            </div>
          ))}
        </div>
      </div>
      <blockquote className="rounded-2xl bg-andino p-6 text-center font-display text-xl font-bold leading-snug text-white sm:text-2xl">
        «Cuando el Estado declara la alerta, la MYPE ya sabe cuánto puede pedir, cuánto puede pagar y a quién vender. El respaldo llega antes que la
        sequía.»
      </blockquote>
    </div>
  );
}
