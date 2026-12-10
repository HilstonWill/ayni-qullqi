"use client";
import { CheckCheck } from "lucide-react";
import { cn } from "@/lib/utils";

export function ChatBubble({
  de,
  hora,
  children,
  ancho = false,
}: {
  de: "bot" | "yo";
  hora: string;
  children: React.ReactNode;
  ancho?: boolean;
}) {
  const yo = de === "yo";
  return (
    <div className={cn("mb-1.5 flex animate-aparecer", yo ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "relative rounded-lg px-2.5 pb-4 pt-1.5 text-[15px] leading-snug text-tinta shadow-panel",
          yo ? "rounded-tr-none bg-wa-out" : "rounded-tl-none bg-white",
          ancho ? "w-[94%]" : "max-w-[85%]",
        )}
      >
        {children}
        <span className="absolute bottom-1 right-2 flex items-center gap-0.5 text-[10px] text-tinta-tenue">
          {hora}
          {yo && <CheckCheck className="h-3.5 w-3.5 text-wa-check" />}
        </span>
      </div>
    </div>
  );
}

export function TypingBubble() {
  return (
    <div className="mb-1.5 flex justify-start">
      <div className="flex gap-1 rounded-lg rounded-tl-none bg-white px-3 py-3 shadow-panel">
        {[0, 1, 2].map((i) => (
          <span key={i} className="h-2 w-2 animate-punto rounded-full bg-stone-400" style={{ animationDelay: `${i * 0.2}s` }} />
        ))}
      </div>
    </div>
  );
}
