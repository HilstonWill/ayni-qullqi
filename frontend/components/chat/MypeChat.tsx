"use client";
// Chat simulado estilo WhatsApp (máquina de estados). No envía mensajes reales.
import { COMPRADORES } from "@ayni/financial-engine";
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { AudioBubble } from "@/components/chat/AudioBubble";
import { ChatBubble, TypingBubble } from "@/components/chat/ChatBubble";
import { PhoneFrame } from "@/components/chat/PhoneFrame";
import { QuickReplies } from "@/components/chat/QuickReplies";
import { CincoDatos } from "@/components/mype/CincoDatos";
import { DiagnosticoPanel, FinanciamientoCard, ReglasList, ScenarioCards } from "@/components/mype/Resultados";
import { usePasaporte } from "@/components/report/usePasaporte";
import { ChatPaso, t } from "@/lib/chat/script";
import { useEvaluacionMype } from "@/lib/hooks";
import { NIVEL_RIESGO, PERIODO_LABEL, RIESGO_LABEL } from "@/lib/labels";
import { horaActual } from "@/lib/utils";
import { useMype } from "@/store/mype";
import { useDemo } from "@/store/useDemo";

type Evento = { yo: string; bot: "compradores" | "informe" | "ahoraNo" | "consejos" };

export function MypeChat({ className }: { className?: string }) {
  const idioma = useMype((s) => s.idioma);
  const paso = useMype((s) => s.chatPaso);
  const setPaso = useMype((s) => s.setChatPaso);
  const setConsentimiento = useMype((s) => s.setConsentimiento);
  const sector = useMype((s) => s.entrada.sector);
  const riesgo = useMype((s) => s.riesgo);
  const periodo = useDemo((s) => s.periodo);
  const ev = useEvaluacionMype();
  const { descargar } = usePasaporte();

  const [visible, setVisible] = useState<number>(paso);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [botsVisibles, setBotsVisibles] = useState(0);
  const hora = useMemo(() => horaActual(), []);
  const finRef = useRef<HTMLDivElement>(null);
  const escribiendo = visible < paso || botsVisibles < eventos.length;

  useEffect(() => {
    if (visible > paso) {
      setVisible(paso);
      setEventos([]);
      setBotsVisibles(0);
      return;
    }
    if (visible < paso) {
      const id = setTimeout(() => setVisible((v) => v + 1), 800);
      return () => clearTimeout(id);
    }
  }, [visible, paso]);

  useEffect(() => {
    if (botsVisibles < eventos.length) {
      const id = setTimeout(() => setBotsVisibles((v) => v + 1), 800);
      return () => clearTimeout(id);
    }
  }, [botsVisibles, eventos.length]);

  useEffect(() => {
    if (paso === ChatPaso.Alerta && visible === ChatPaso.Alerta) {
      const id = setTimeout(() => setPaso(ChatPaso.Invitacion), 1200);
      return () => clearTimeout(id);
    }
  }, [paso, visible, setPaso]);

  useEffect(() => {
    const cont = finRef.current?.parentElement;
    if (cont) cont.scrollTo({ top: cont.scrollHeight, behavior: "smooth" });
  }, [visible, eventos.length, botsVisibles, escribiendo]);

  const alerta =
    ev.alerta.nivel === "verde"
      ? t("alertaVerde", idioma, { distrito: ev.alerta.distrito })
      : t("alerta", idioma, { distrito: ev.alerta.distrito, nivel: NIVEL_RIESGO[ev.alerta.nivel], riesgo: RIESGO_LABEL[riesgo], periodo: PERIODO_LABEL[periodo] });

  const compradores = COMPRADORES.filter((b) => b.sectores.includes(sector));
  const datosCompletos = ev.diagnostico.estado === "completo";

  return (
    <PhoneFrame idioma={idioma} escribiendo={escribiendo} className={className}>
      <div className="mx-auto mb-3 w-fit rounded-md bg-[#FFF5C4] px-3 py-1 text-center text-[11px] text-tinta-suave shadow-panel">
        🔒 Simulación · no se envían mensajes reales
      </div>

      {visible >= ChatPaso.Alerta && (
        <>
          <ChatBubble de="bot" hora={hora}>
            {alerta}
          </ChatBubble>
          <ChatBubble de="bot" hora={hora}>
            <AudioBubble idioma={idioma} etiqueta={t("audio", idioma)} />
          </ChatBubble>
        </>
      )}
      {visible >= ChatPaso.Invitacion && (
        <ChatBubble de="bot" hora={hora}>
          {t("invitacion", idioma)}
        </ChatBubble>
      )}
      {paso === ChatPaso.Invitacion && visible === ChatPaso.Invitacion && !escribiendo && (
        <QuickReplies
          opciones={[
            { id: "si", label: t("si", idioma), primaria: true },
            { id: "no", label: t("ahoraNo", idioma) },
          ]}
          onElegir={(id) => (id === "si" ? setPaso(ChatPaso.Consentimiento) : setEventos((x) => [...x, { yo: t("ahoraNo", idioma), bot: "ahoraNo" }]))}
        />
      )}

      {paso >= ChatPaso.Consentimiento && (
        <ChatBubble de="yo" hora={hora}>
          {t("si", idioma)}
        </ChatBubble>
      )}
      {visible >= ChatPaso.Consentimiento && (
        <ChatBubble de="bot" hora={hora}>
          {t("consentimiento", idioma)}
        </ChatBubble>
      )}
      {paso === ChatPaso.Consentimiento && visible === ChatPaso.Consentimiento && (
        <QuickReplies
          opciones={[{ id: "ok", label: t("acepto", idioma), primaria: true }]}
          onElegir={() => {
            setConsentimiento(true);
            setPaso(ChatPaso.Datos);
          }}
        />
      )}

      {paso >= ChatPaso.Datos && (
        <ChatBubble de="yo" hora={hora}>
          {t("acepto", idioma)}
        </ChatBubble>
      )}
      {visible >= ChatPaso.Datos && (
        <ChatBubble de="bot" hora={hora} ancho>
          <p className="mb-2">{t("pedirDatos", idioma)}</p>
          <CincoDatos compacto />
        </ChatBubble>
      )}
      {paso === ChatPaso.Datos && visible === ChatPaso.Datos && (
        <QuickReplies opciones={[{ id: "ver", label: t("verResultado", idioma), primaria: true }]} onElegir={() => setPaso(ChatPaso.Resultado)} />
      )}

      {paso >= ChatPaso.Resultado && (
        <ChatBubble de="yo" hora={hora}>
          {t("verResultado", idioma)}
        </ChatBubble>
      )}
      {visible >= ChatPaso.Resultado && (
        <ChatBubble de="bot" hora={hora} ancho>
          {!datosCompletos ? (
            <p>{t("incompleto", idioma)}</p>
          ) : (
            <div className="grid gap-2">
              <p>{t("diagnostico", idioma)}</p>
              <DiagnosticoPanel d={ev.diagnostico} compacto />
              <p>{t("escenarios", idioma)}</p>
              {ev.escenarios && <ScenarioCards escenarios={ev.escenarios} compacto />}
              <p>{t("recomendacion", idioma)}</p>
              <FinanciamientoCard f={ev.financiamiento} conSupuestos={false} />
            </div>
          )}
        </ChatBubble>
      )}

      {eventos.map((e, i) => (
        <div key={i}>
          <ChatBubble de="yo" hora={hora}>
            {e.yo}
          </ChatBubble>
          {i < botsVisibles && (
            <ChatBubble de="bot" hora={hora} ancho={e.bot === "compradores" || e.bot === "consejos"}>
              {e.bot === "ahoraNo" && t("ahoraNoRespuesta", idioma)}
              {e.bot === "informe" && t("informeListo", idioma)}
              {e.bot === "consejos" && <ReglasList reglas={ev.reglas} max={3} />}
              {e.bot === "compradores" && (
                <>
                  <p className="mb-2">{t("compradoresIntro", idioma)}</p>
                  <ul className="grid gap-1.5 text-sm">
                    {compradores.length ? (
                      compradores.map((b) => (
                        <li key={b.id} className="rounded-lg bg-arena p-2">
                          <b>{b.nombre}</b>
                          <div className="text-xs text-tinta-suave">
                            {b.producto} · {b.precioReferencia}
                          </div>
                        </li>
                      ))
                    ) : (
                      <li className="text-tinta-suave">No hay compradores ficticios para este sector.</li>
                    )}
                  </ul>
                </>
              )}
            </ChatBubble>
          )}
        </div>
      ))}

      {paso >= ChatPaso.Resultado && visible === paso && !escribiendo && datosCompletos && (
        <div className="mb-2 flex flex-col gap-1.5 px-1">
          <QuickReplies
            opciones={[
              { id: "informe", label: t("informe", idioma), primaria: true },
              { id: "consejos", label: t("consejos", idioma) },
              { id: "compradores", label: t("compradores", idioma) },
            ]}
            onElegir={(id) => {
              if (id === "informe") {
                setEventos((x) => [...x, { yo: t("informe", idioma), bot: "informe" }]);
                void descargar();
              } else setEventos((x) => [...x, { yo: t(id as "consejos" | "compradores", idioma), bot: id as "consejos" | "compradores" }]);
            }}
          />
          <Link href="/mype/financiamiento" className="min-h-11 rounded-lg border bg-white px-3 py-2 text-center text-[15px] font-semibold text-[#008069] shadow-panel">
            {t("verRuta", idioma)}
          </Link>
        </div>
      )}
      {escribiendo && <TypingBubble />}
      <div ref={finRef} />
    </PhoneFrame>
  );
}
