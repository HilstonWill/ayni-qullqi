"use client";
import { ChevronLeft, ChevronRight, FileDown, Loader2, RotateCcw, Timer } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { CajaView } from "@/components/caja/CajaView";
import { MypeChat } from "@/components/chat/MypeChat";
import { EstadoView } from "@/components/estado/EstadoView";
import { GuiaBoton } from "@/components/guia/Guia";
import { CajaChart, DiagnosticoPanel, FinanciamientoCard, ReglasList, ScenarioCards } from "@/components/mype/Resultados";
import { PeriodoSelector } from "@/components/PeriodoSelector";
import { usePasaporte } from "@/components/report/usePasaporte";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useEvaluacionMype } from "@/lib/hooks";
import { AVISO_DEMO } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useMypeDemo } from "@/store/mype";
import { useDemo } from "@/store/useDemo";
import { useModo } from "@/store/useModo";

const PASOS = [
  { titulo: "La alerta por distrito", frase: "Un mapa real de Cusco con niveles de alerta ficticios por período." },
  { titulo: "La MYPE responde 5 datos", frase: "Chat simple: ventas, costos, gastos fijos, cuota y caja. «No sé» es válido." },
  { titulo: "Prueba de estrés", frase: "Tres escenarios, brecha de caja y meses de autonomía, calculados al instante." },
  { titulo: "Ruta de financiamiento", frase: "Primero la capacidad de pago. Si el escenario severo no alcanza, no se recomienda crédito." },
  { titulo: "Pasaporte financiero", frase: "PDF generado en el navegador, sin URL pública ni QR." },
  { titulo: "La entidad y el Estado", frase: "La misma lógica evalúa una cartera ficticia y agrega indicadores por distrito." },
];

function Paso2() {
  const ev = useEvaluacionMype();
  if (!ev.escenarios) return <p className="text-sm">Complete los 5 datos en el paso anterior.</p>;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <ScenarioCards escenarios={ev.escenarios} />
      <Card>
        <CardContent className="pt-4">
          <CajaChart escenarios={ev.escenarios} />
        </CardContent>
      </Card>
    </div>
  );
}

function Paso3() {
  const ev = useEvaluacionMype();
  const ajustes = useMypeDemo((s) => s.ajustes);
  const setAjuste = useMypeDemo((s) => s.setAjuste);
  const limpiar = useMypeDemo((s) => s.limpiarAjustes);
  const extremo = ajustes.severo?.caidaVentas === 0.8;
  return (
    <div className="grid gap-4 lg:grid-cols-2">
      <div className="grid content-start gap-3">
        <FinanciamientoCard f={ev.financiamiento} />
        <Button variant="outline" onClick={() => (extremo ? limpiar() : setAjuste("severo", { caidaVentas: 0.8, duracionMeses: 12 }))}>
          {extremo ? "Volver al escenario severo por defecto" : "Probar un severo extremo (caída de 80 %)"}
        </Button>
        <p className="text-xs text-tinta-tenue">Con un severo deficitario, la ruta cambia a recuperación o reprogramación: el sistema no empuja a endeudarse.</p>
      </div>
      <Card>
        <CardContent className="pt-4">
          <ReglasList reglas={ev.reglas} max={4} />
        </CardContent>
      </Card>
    </div>
  );
}

function Paso4() {
  const ev = useEvaluacionMype();
  const { descargar, generando } = usePasaporte();
  return (
    <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
      <Card>
        <CardContent className="pt-4">
          <DiagnosticoPanel d={ev.diagnostico} compacto />
        </CardContent>
      </Card>
      <div className="grid content-start gap-3">
        <Button size="lg" onClick={descargar} disabled={generando}>
          {generando ? <Loader2 className="animate-spin" /> : <FileDown />} Descargar pasaporte (PDF)
        </Button>
        <p className="text-sm text-tinta-suave">Información declarada y orientativa. No es certificación ni aprobación crediticia.</p>
      </div>
    </div>
  );
}

export default function DemoPage() {
  const paso = useDemo((s) => s.demoPaso);
  const setPaso = useDemo((s) => s.setDemoPaso);
  const reiniciarDemo = useDemo((s) => s.reiniciar);
  const setModo = useModo((s) => s.setModo);
  const modo = useModo((s) => s.modo);
  const [inicio, setInicio] = useState(() => Date.now());
  const [ahora, setAhora] = useState(() => Date.now());

  // La demostración usa siempre la MYPE ficticia.
  useEffect(() => {
    if (modo !== "demo") setModo("demo");
  }, [modo, setModo]);

  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const tecla = (e: KeyboardEvent) => {
      const el = e.target as HTMLElement;
      if (el.closest("input, textarea, select, [contenteditable]")) return;
      if (e.key === "ArrowRight" || e.key === "PageDown") setPaso(Math.min(PASOS.length - 1, paso + 1));
      if (e.key === "ArrowLeft" || e.key === "PageUp") setPaso(Math.max(0, paso - 1));
    };
    window.addEventListener("keydown", tecla);
    return () => window.removeEventListener("keydown", tecla);
  }, [paso, setPaso]);

  const reiniciar = () => {
    reiniciarDemo();
    useMypeDemo.getState().borrarTodo();
    setInicio(Date.now());
  };

  const seg = Math.floor((ahora - inicio) / 1000);
  const p = PASOS[paso] ?? PASOS[0]!;

  return (
    <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h1 className="font-display text-2xl font-bold">Demostración guiada</h1>
          <GuiaBoton vista="demo" />
        </div>
        <div className="flex items-center gap-2 text-sm">
          <span className={cn("inline-flex items-center gap-1 tabular", seg > 240 && "text-semaforo-rojo")}>
            <Timer className="h-4 w-4" /> {Math.floor(seg / 60)}:{String(seg % 60).padStart(2, "0")} / 4:00
          </span>
          <Button variant="outline" size="sm" onClick={reiniciar}>
            <RotateCcw /> Reiniciar demo
          </Button>
        </div>
      </div>
      <ol className="mb-5 grid grid-cols-3 gap-1 md:grid-cols-6" data-guia="pasos">
        {PASOS.map((x, i) => (
          <li key={x.titulo}>
            <button
              onClick={() => setPaso(i)}
              aria-current={i === paso ? "step" : undefined}
              className={cn("w-full rounded-lg border px-2 py-2 text-left text-xs font-semibold", i === paso ? "border-andino bg-andino text-white" : i < paso ? "border-andino-light bg-andino-wash" : "border-linea bg-white")}
            >
              {i + 1}. {x.titulo}
            </button>
          </li>
        ))}
      </ol>
      <div className="mb-4">
        <h2 className="font-display text-xl font-bold">
          Paso {paso + 1}: {p.titulo}
        </h2>
        <p className="text-tinta-suave">{p.frase}</p>
      </div>

      <section className="min-h-[420px]">
        {paso === 0 && (
          <div className="grid gap-3">
            <PeriodoSelector />
            <EstadoView compacto altoMapa={380} />
          </div>
        )}
        {paso === 1 && (
          <div className="grid gap-4 lg:grid-cols-[400px_1fr]">
            <MypeChat />
            <p className="text-sm text-tinta-suave">
              MYPE ficticia precargada. Pruebe responder «no sé» a un dato: el resultado queda incompleto y no se inventa el valor. Más detalle en{" "}
              <Link className="underline" href="/mype/perfil">
                Mi perfil
              </Link>
              .
            </p>
          </div>
        )}
        {paso === 2 && <Paso2 />}
        {paso === 3 && <Paso3 />}
        {paso === 4 && <Paso4 />}
        {paso === 5 && <CajaView compacto />}
      </section>

      <div className="mt-6 flex items-center justify-between">
        <Button variant="outline" onClick={() => setPaso(Math.max(0, paso - 1))} disabled={paso === 0}>
          <ChevronLeft /> Anterior
        </Button>
        <span className="hidden text-xs text-tinta-tenue sm:block">Use ← y → para navegar · {AVISO_DEMO}</span>
        <Button onClick={() => setPaso(Math.min(PASOS.length - 1, paso + 1))} disabled={paso === PASOS.length - 1}>
          Siguiente <ChevronRight />
        </Button>
      </div>
    </main>
  );
}
