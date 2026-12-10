"use client";
import { Pause, Play } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { toast } from "@/components/ui/toast";
import { rutaAudio, type Idioma } from "@/lib/chat/script";

/** Burbuja de nota de voz. Reproduce /public/audio/alerta-{qu|es}.mp3 (grabados por el líder del equipo). */
export function AudioBubble({ idioma, etiqueta }: { idioma: Idioma; etiqueta: string }) {
  const ref = useRef<HTMLAudioElement | null>(null);
  const [sonando, setSonando] = useState(false);
  const [progreso, setProgreso] = useState(0);

  useEffect(() => () => ref.current?.pause(), []);

  const alternar = async () => {
    if (sonando) {
      ref.current?.pause();
      setSonando(false);
      return;
    }
    const audio = new Audio(rutaAudio(idioma));
    ref.current = audio;
    audio.ontimeupdate = () => setProgreso(audio.duration ? audio.currentTime / audio.duration : 0);
    audio.onended = () => {
      setSonando(false);
      setProgreso(0);
    };
    try {
      await audio.play();
      setSonando(true);
    } catch {
      toast("Audio pendiente de grabar", `Falta el archivo public${rutaAudio(idioma)} (lo graba el líder del equipo).`, "info");
    }
  };

  const barras = [4, 9, 6, 12, 8, 14, 10, 6, 11, 7, 13, 5, 9, 12, 6, 10, 8, 4, 9, 6];
  return (
    <div className="flex min-w-[220px] items-center gap-2 pr-6">
      <button
        onClick={alternar}
        aria-label={sonando ? "Pausar" : etiqueta}
        className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#00A884] text-white"
      >
        {sonando ? <Pause className="h-4 w-4" /> : <Play className="ml-0.5 h-4 w-4" />}
      </button>
      <div className="flex flex-1 flex-col">
        <div className="flex h-5 items-center gap-[2px]">
          {barras.map((h, i) => (
            <span
              key={i}
              className={i / barras.length <= progreso ? "bg-[#00A884]" : "bg-stone-300"}
              style={{ width: 3, height: h, borderRadius: 2 }}
            />
          ))}
        </div>
        <span className="text-[11px] text-tinta-tenue">
          {etiqueta} · {idioma === "qu" ? "Runasimi" : "Español"}
        </span>
      </div>
    </div>
  );
}
