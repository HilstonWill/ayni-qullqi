"use client";
import { X } from "lucide-react";
import * as React from "react";
import { cn } from "@/lib/utils";

/** Panel lateral (drawer) accesible y sin dependencias. */
export function Sheet({
  open,
  onClose,
  title,
  children,
  className,
}: {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  React.useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[1000] flex justify-end" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40 animate-aparecer" onClick={onClose} />
      <div className={cn("relative flex h-full w-full max-w-xl flex-col bg-[#FAFBF9] shadow-2xl animate-aparecer", className)}>
        <div className="flex items-center justify-between border-b border-linea bg-white px-5 py-4">
          <div className="font-display text-lg font-bold">{title}</div>
          <button onClick={onClose} className="rounded-md p-1 hover:bg-andino-wash" aria-label="Cerrar">
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">{children}</div>
      </div>
    </div>
  );
}
