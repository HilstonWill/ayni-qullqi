"use client";
import { useEffect, useMemo, useRef, useState } from "react";
import { AudioBubble } from "@/components/chat/AudioBubble";
import { ChatBubble, TypingBubble } from "@/components/chat/ChatBubble";
import { PhoneFrame } from "@/components/chat/PhoneFrame";
import { QuickReplies, type Opcion } from "@/components/chat/QuickReplies";
import { useDescargarInforme } from "@/components/report/DownloadReportButton";
import { BuyersList } from "@/components/stress/BuyersList";
import { InputsForm } from "@/components/stress/InputsForm";
import { Recommendation } from "@/components/stress/Recommendation";
import { ScenarioCards } from "@/components/stress/ScenarioCards";
import { toast } from "@/components/ui/toast";
import { ChatPaso, t } from "@/lib/chat/script";
import { soles } from "@/lib/engine/format";
import { useResultadoMype, useSupuestos } from "@/lib/hooks";
import { NIVEL_RIESGO } from "@/lib/labels";
import { horaActual } from "@/lib/utils";
import { useAyni } from "@/store/useAyni";

type Evento = { paso: ChatPaso; yo: string; bot: "compradores" | "informe" | "ahoraNo" };

/** Máquina de estados del chat (sección 8.1). Cada respuesta del bot aparece tras 800 ms de "escribiendo…". */
export function MypeChat({ animarInicio = false, className }: { animarInicio?: boolean; className?: string }) {
  const idioma = useAyni((s) => s.idioma);
  const paso = useAyni((s) => s.chatPaso);
  const setPaso = useAyni((s) => s.setChatPaso);
  const setConsentimiento = useAyni((s) => s.setConsentimiento);
  const entrada = useAyni((s) => s.entrada);
  const estadoNueva = useAyni((s) => s.estados.NUEVA);
  const setEstado = useAyni((s) => s.setEstado);
  const resultado = useResultadoMype();
  const supuestos = useSupuestos();
  const { descargar } = useDescargarInforme();
  const rec = resultado.recomendacion;

  const [visible, setVisible] = useState<number>(animarInicio ? -1 : paso);
  const [eventos, setEventos] = useState<Evento[]>([]);
  const [botsVisibles, setBotsVisibles] = useState(0);
  const hora = useMemo(() => horaActual(), []);
  const finRef = useRef<HTMLDivElement>(null);

  const escribiendo = visible < paso || botsVisibles < eventos.length;

  // Avance de la máquina de estados con el retardo de "escribiendo…".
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

  // Tras la alerta, el bot envía la invitación.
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
    resultado.nivelDistrito === "verde"
      ? t("alertaVerde", idioma, { distrito: resultado.distrito })
      : t("alerta", idioma, { distrito: resultado.distrito, nivel: NIVEL_RIESGO[resultado.nivelDistrito], meses: t("mesesAlerta", idioma) });

  const agregarEvento = (e: Evento) => setEventos((x) => [...x, e]);

  const renderEventos = (p: ChatPaso) =>
    eventos.map((e, i) =>
      e.paso !== p ? null : (
        <div key={i}>
          <ChatBubble de="yo" hora={hora}>
            {e.yo}
          </ChatBubble>
          {i < botsVisibles && (
            <ChatBubble de="bot" hora={hora} ancho={e.bot === "compradores"}>
              {e.bot === "ahoraNo" && t("ahoraNoRespuesta", idioma)}
              {e.bot === "informe" && t("informeListo", idioma)}
              {e.bot === "compradores" && (
                <>
                  <p className="mb-2">{t("compradoresIntro", idioma)}</p>
                  <BuyersList sector={entrada.sector} provincia={resultado.provincia} />
                </>
              )}
            </ChatBubble>
          )}
        </div>
      ),
    );

  const opcionesResultado: Opcion[] = [];
  if (!estadoNueva) {
    if (rec.nivelGlobal === "verde") opcionesResultado.push({ id: "activar", label: t("activar", idioma), primaria: true });
    else if (rec.nivelGlobal === "ambar" && rec.creditoAlternativo)
      opcionesResultado.push({ id: "activar", label: t("activarPuente", idioma), primaria: true });
    else if (rec.tipo === "reprogramacion") opcionesResultado.push({ id: "reprogramar", label: t("reprogramar", idioma), primaria: true });
  }
  opcionesResultado.push({ id: "compradores", label: t("compradores", idioma) }, { id: "informe", label: t("informe", idioma) });

  const elegirResultado = (id: string) => {
    if (id === "activar") {
      const monto = rec.tipo === "credito" ? rec.monto : (rec.creditoAlternativo?.monto ?? 0);
      setEstado("NUEVA", { tipo: "preaprobado", monto, fecha: new Date().toISOString() });
      setPaso(ChatPaso.Confirmado);
      toast("Preaprobación simulada activada", `${soles(monto)} · visible en el tablero de la Caja`);
    } else if (id === "reprogramar") {
      setEstado("NUEVA", { tipo: "reprogramacion", monto: 0, fecha: new Date().toISOString() });
      setPaso(ChatPaso.Confirmado);
    } else if (id === "compradores") {
      agregarEvento({ paso: paso, yo: t("compradores", idioma), bot: "compradores" });
    } else if (id === "informe") {
      agregarEvento({ paso: paso, yo: t("informe", idioma), bot: "informe" });
      void descargar();
    }
  };

  const datosValidos = entrada.ventasMensuales > 0;

  return (
    <PhoneFrame idioma={idioma} escribiendo={escribiendo} className={className}>
      <div className="mx-auto mb-3 w-fit rounded-md bg-[#FFF5C4] px-3 py-1 text-center text-[11px] text-tinta-suave shadow-panel">
        🔒 Simulación · datos de demostración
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
      {renderEventos(ChatPaso.Invitacion)}
      {paso === ChatPaso.Invitacion && visible === ChatPaso.Invitacion && !escribiendo && (
        <QuickReplies
          opciones={[
            { id: "si", label: t("si", idioma), primaria: true },
            { id: "no", label: t("ahoraNo", idioma) },
          ]}
          onElegir={(id) =>
            id === "si"
              ? setPaso(ChatPaso.Consentimiento)
              : agregarEvento({ paso: ChatPaso.Invitacion, yo: t("ahoraNo", idioma), bot: "ahoraNo" })
          }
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
          <InputsForm compacto />
        </ChatBubble>
      )}
      {paso === ChatPaso.Datos && visible === ChatPaso.Datos && (
        <QuickReplies
          opciones={[{ id: "ver", label: t("verResultado", idioma), primaria: true, disabled: !datosValidos }]}
          onElegir={() => setPaso(ChatPaso.Resultado)}
        />
      )}

      {paso >= ChatPaso.Resultado && (
        <ChatBubble de="yo" hora={hora}>
          {t("verResultado", idioma)}
        </ChatBubble>
      )}
      {visible >= ChatPaso.Resultado && (
        <ChatBubble de="bot" hora={hora} ancho>
          <p className="mb-2">{t("resultado", idioma)}</p>
          <ScenarioCards escenarios={resultado.escenarios} supuestos={supuestos} sector={entrada.sector} compacto />
          <div className="mt-2">
            <Recommendation rec={rec} conSupuestos={false} />
          </div>
        </ChatBubble>
      )}
      {renderEventos(ChatPaso.Resultado)}

      {paso >= ChatPaso.Confirmado && (
        <ChatBubble de="yo" hora={hora}>
          {estadoNueva?.tipo === "reprogramacion" ? t("reprogramar", idioma) : t("activar", idioma)}
        </ChatBubble>
      )}
      {visible >= ChatPaso.Confirmado && (
        <ChatBubble de="bot" hora={hora}>
          {estadoNueva?.tipo === "reprogramacion"
            ? t("confirmadoReprogramacion", idioma)
            : t("confirmado", idioma, { monto: soles(estadoNueva?.monto ?? 0) })}
        </ChatBubble>
      )}
      {renderEventos(ChatPaso.Confirmado)}

      {paso >= ChatPaso.Resultado && visible === paso && !escribiendo && (
        <QuickReplies opciones={opcionesResultado} onElegir={elegirResultado} />
      )}

      {escribiendo && <TypingBubble />}
      <div ref={finRef} />
    </PhoneFrame>
  );
}
