"use client";
import { ArrowLeft, BadgeCheck, Mic, MoreVertical, Paperclip, Phone, Video } from "lucide-react";
import { LogoIcon } from "@/components/Logo";
import { t, type Idioma } from "@/lib/chat/script";
import { cn } from "@/lib/utils";

/** Marco de teléfono con la estética de WhatsApp (sin marcas: es una simulación). */
export function PhoneFrame({
  idioma,
  escribiendo,
  children,
  className,
}: {
  idioma: Idioma;
  escribiendo: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "mx-auto flex w-full max-w-[420px] flex-col overflow-hidden bg-wa-bg sm:rounded-[2.2rem] sm:border-[10px] sm:border-stone-900 sm:shadow-2xl",
        "h-[calc(100dvh-150px)] min-h-[520px] sm:h-[min(780px,calc(100dvh-160px))]",
        className,
      )}
    >
      <div className="flex items-center gap-2 bg-wa-header px-2 py-2 text-white">
        <ArrowLeft className="h-5 w-5 opacity-90" />
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white">
          <LogoIcon className="h-7 w-7" />
        </span>
        <div className="min-w-0 flex-1 leading-tight">
          <div className="flex items-center gap-1 truncate text-[15px] font-semibold">
            {t("contacto", idioma)}
            <BadgeCheck className="h-4 w-4 shrink-0 fill-[#25D366] text-wa-header" />
          </div>
          <div className="text-xs opacity-80">{escribiendo ? t("escribiendo", idioma) : t("enLinea", idioma)}</div>
        </div>
        <Video className="h-5 w-5 opacity-90" />
        <Phone className="ml-3 h-5 w-5 opacity-90" />
        <MoreVertical className="ml-2 h-5 w-5 opacity-90" />
      </div>
      <div
        className="relative flex-1 overflow-y-auto px-2.5 py-3"
        style={{
          backgroundImage: "radial-gradient(rgba(0,0,0,0.035) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      >
        {children}
      </div>
      <div className="flex items-center gap-2 bg-[#F0F0F0] px-2 py-2">
        <div className="flex flex-1 items-center gap-2 rounded-full bg-white px-3 py-2 text-sm text-tinta-tenue">
          <Paperclip className="h-4 w-4" />
          Mensaje (simulación)
        </div>
        <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#00A884] text-white">
          <Mic className="h-5 w-5" />
        </span>
      </div>
    </div>
  );
}
