"use client";
import { CheckCircle2, Info } from "lucide-react";
import { create } from "zustand";

interface Toast {
  id: number;
  titulo: string;
  detalle?: string;
  tipo?: "ok" | "info";
}

const useToasts = create<{ toasts: Toast[]; add: (t: Omit<Toast, "id">) => void; remove: (id: number) => void }>((set) => ({
  toasts: [],
  add: (t) => {
    const id = Date.now() + Math.random();
    set((s) => ({ toasts: [...s.toasts, { ...t, id }] }));
    setTimeout(() => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })), 3800);
  },
  remove: (id) => set((s) => ({ toasts: s.toasts.filter((x) => x.id !== id) })),
}));

export function toast(titulo: string, detalle?: string, tipo: Toast["tipo"] = "ok") {
  useToasts.getState().add({ titulo, detalle, tipo });
}

export function Toaster() {
  const toasts = useToasts((s) => s.toasts);
  const remove = useToasts((s) => s.remove);
  return (
    <div className="pointer-events-none fixed bottom-4 right-4 z-[2000] flex w-[min(92vw,380px)] flex-col gap-2 print:hidden">
      {toasts.map((t) => (
        <div
          key={t.id}
          onClick={() => remove(t.id)}
          className="pointer-events-auto flex animate-aparecer items-start gap-3 rounded-xl border border-stone-200 bg-white p-4 shadow-lg"
        >
          {t.tipo === "info" ? <Info className="mt-0.5 h-5 w-5 text-sky-600" /> : <CheckCircle2 className="mt-0.5 h-5 w-5 text-semaforo-verde" />}
          <div>
            <div className="font-semibold text-stone-900">{t.titulo}</div>
            {t.detalle && <div className="text-sm text-stone-600">{t.detalle}</div>}
          </div>
        </div>
      ))}
    </div>
  );
}
