"use client";
// Lee en voz alta un texto corto, para quien prefiere escuchar antes que leer.
// Solo usa voces del propio equipo (localService): el texto no se envía a ningún servicio de voz en internet.
import { Volume2, VolumeX } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

function vozLocal(): SpeechSynthesisVoice | null {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return null;
  const voces = window.speechSynthesis.getVoices().filter((v) => v.localService && v.lang.toLowerCase().startsWith("es"));
  return voces.find((v) => v.lang.toLowerCase() === "es-pe") ?? voces.find((v) => /es-(419|us|mx)/i.test(v.lang)) ?? voces[0] ?? null;
}

export function Escuchar({ texto, className, claro = false }: { texto: string; className?: string; claro?: boolean }) {
  const [voz, setVoz] = useState<SpeechSynthesisVoice | null>(null);
  const [hablando, setHablando] = useState(false);

  useEffect(() => {
    if (!("speechSynthesis" in window)) return;
    const cargar = () => setVoz(vozLocal());
    cargar();
    window.speechSynthesis.addEventListener("voiceschanged", cargar);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", cargar);
      window.speechSynthesis.cancel();
    };
  }, []);

  if (!voz) return null;

  const alternar = () => {
    const s = window.speechSynthesis;
    if (hablando) {
      s.cancel();
      setHablando(false);
      return;
    }
    s.cancel();
    const u = new SpeechSynthesisUtterance(texto);
    u.voice = voz;
    u.lang = voz.lang;
    u.rate = 0.95;
    u.onend = () => setHablando(false);
    u.onerror = () => setHablando(false);
    setHablando(true);
    s.speak(u);
  };

  const I = hablando ? VolumeX : Volume2;
  return (
    <button
      type="button"
      onClick={alternar}
      aria-label={hablando ? "Dejar de escuchar" : "Escuchar"}
      className={cn(
        "inline-flex min-h-11 items-center gap-2 rounded-full px-4 py-2 text-[15px] font-semibold transition",
        claro ? "bg-white/80 text-tinta hover:bg-white" : "bg-andino text-white hover:bg-andino-dark",
        className,
      )}
    >
      <I className="h-5 w-5" /> {hablando ? "Parar" : "Escuchar"}
    </button>
  );
}
