"use client";
import { ClipboardCheck, FileDown, Printer, Trash2 } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { toast } from "@/components/ui/toast";
import { SECTORES } from "@/lib/engine/types";
import { SECTOR_LABEL } from "@/lib/labels";
import { descargarArchivo, fechaLarga } from "@/lib/utils";
import { useAyni, type Validacion } from "@/store/useAyni";

const VACIO: Omit<Validacion, "id" | "fecha"> = {
  mype: "",
  sector: SECTOR_LABEL.alpaca_fibra,
  problemaConfirmado: true,
  entendioResultado: 4,
  usariaAlerta: true,
  pediriaCredito: "si",
  comentarios: "",
  cambiosAplicados: "",
};

const CREDITO_LABEL = { si: "Sí", no: "No", con_cambios: "Con cambios" };

function csv(vs: Validacion[]): string {
  const cab = ["fecha", "mype", "sector", "problema_confirmado", "entendio_resultado_1a5", "usaria_alerta_whatsapp", "pediria_credito", "comentarios", "cambios_aplicados"];
  const esc = (x: string | number | boolean) => `"${String(x).replace(/"/g, '""')}"`;
  const filas = vs.map((v) =>
    [v.fecha, v.mype, v.sector, v.problemaConfirmado ? "si" : "no", v.entendioResultado, v.usariaAlerta ? "si" : "no", v.pediriaCredito, v.comentarios, v.cambiosAplicados]
      .map(esc)
      .join(","),
  );
  return "﻿" + [cab.join(","), ...filas].join("\r\n");
}

export default function ValidacionPage() {
  const validaciones = useAyni((s) => s.validaciones);
  const agregar = useAyni((s) => s.agregarValidacion);
  const eliminar = useAyni((s) => s.eliminarValidacion);
  const [f, setF] = useState(VACIO);

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!f.mype.trim()) return toast("Falta el nombre de la MYPE", undefined, "info");
    agregar({ ...f, id: crypto.randomUUID(), fecha: new Date().toISOString().slice(0, 16).replace("T", " ") });
    setF(VACIO);
    toast("Validación registrada", f.mype);
  };

  return (
    <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
      <div className="no-print">
        <PageHeader
          vista="validacion"
          contexto="Fase 3 · Prototipa y valida"
          titulo="Registro de validación con las MYPE"
          descripcion="Llénelo con las 2 MYPE de la mesa. Se guarda solo en este navegador; exporte a CSV o PDF como evidencia para el jurado."
        />
      </div>

      <div className="grid gap-6 lg:grid-cols-[400px_1fr]">
        <form data-guia="formulario" onSubmit={guardar} className="no-print space-y-3 rounded-2xl border border-linea bg-white p-5 shadow-panel">
          <div className="grid gap-1">
            <Label htmlFor="v-mype">MYPE (nombre o código)</Label>
            <Input id="v-mype" value={f.mype} onChange={(e) => setF({ ...f, mype: e.target.value })} placeholder="Ej.: MYPE 1 de la mesa" />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="v-sector">Sector</Label>
            <Select id="v-sector" value={f.sector} onChange={(e) => setF({ ...f, sector: e.target.value })}>
              {SECTORES.map((s) => (
                <option key={s}>{SECTOR_LABEL[s]}</option>
              ))}
            </Select>
          </div>
          <SiNo label="¿Confirmó el problema (la cuota no espera a la lluvia)?" valor={f.problemaConfirmado} onChange={(v) => setF({ ...f, problemaConfirmado: v })} />
          <div className="grid gap-1">
            <Label>¿Entendió el resultado? (1 = nada, 5 = todo)</Label>
            <div className="flex gap-1">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  type="button"
                  key={n}
                  onClick={() => setF({ ...f, entendioResultado: n })}
                  className={`h-11 flex-1 rounded-lg border font-bold ${f.entendioResultado === n ? "border-andino bg-andino text-white" : "border-linea bg-white"}`}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
          <SiNo label="¿Usaría la alerta por WhatsApp?" valor={f.usariaAlerta} onChange={(v) => setF({ ...f, usariaAlerta: v })} />
          <div className="grid gap-1">
            <Label htmlFor="v-cred">¿Pediría el crédito sugerido?</Label>
            <Select id="v-cred" value={f.pediriaCredito} onChange={(e) => setF({ ...f, pediriaCredito: e.target.value as Validacion["pediriaCredito"] })}>
              <option value="si">Sí</option>
              <option value="no">No</option>
              <option value="con_cambios">Con cambios</option>
            </Select>
          </div>
          <div className="grid gap-1">
            <Label htmlFor="v-com">Comentarios textuales</Label>
            <Textarea id="v-com" value={f.comentarios} onChange={(e) => setF({ ...f, comentarios: e.target.value })} placeholder="Lo que dijo la MYPE, con sus palabras" />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="v-cam">Cambios aplicados al prototipo</Label>
            <Textarea id="v-cam" value={f.cambiosAplicados} onChange={(e) => setF({ ...f, cambiosAplicados: e.target.value })} />
          </div>
          <Button type="submit" className="w-full" size="lg">
            <ClipboardCheck /> Registrar validación
          </Button>
        </form>

        <section className="space-y-3">
          <Resumen validaciones={validaciones} />
          <div data-guia="exportar" className="no-print flex flex-wrap gap-2">
            <Button variant="outline" disabled={!validaciones.length} onClick={() => descargarArchivo("validacion-ayni-qullqi.csv", csv(validaciones), "text/csv;charset=utf-8")}>
              <FileDown /> Exportar CSV
            </Button>
            <Button variant="outline" disabled={!validaciones.length} onClick={() => window.print()}>
              <Printer /> Exportar PDF
            </Button>
          </div>
          <div data-guia="registros" className="rounded-2xl border border-linea bg-white p-4 shadow-panel print:border-0 print:shadow-none">
            <div className="mb-3 hidden print:block">
              <div className="text-xl font-bold">Ayni Qullqi · Registro de validación con las MYPE</div>
              <div className="text-sm">Hackathon COREMYPE Cusco 2026 · {fechaLarga()} · Información reservada de las MYPE</div>
            </div>
            {validaciones.length === 0 ? (
              <p className="py-10 text-center text-tinta-tenue">Aún no hay validaciones. Fase B: registrar aquí a las 2 MYPE de la mesa.</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[720px] text-sm">
                  <thead className="bg-andino-wash text-left text-xs text-tinta-suave">
                    <tr>
                      <th className="p-2">MYPE</th>
                      <th className="p-2">Sector</th>
                      <th className="p-2">Problema</th>
                      <th className="p-2">Entendió</th>
                      <th className="p-2">Alerta WA</th>
                      <th className="p-2">Crédito</th>
                      <th className="p-2">Comentarios / cambios</th>
                      <th className="no-print" />
                    </tr>
                  </thead>
                  <tbody>
                    {validaciones.map((v) => (
                      <tr key={v.id} className="border-t border-linea align-top">
                        <td className="p-2 font-medium">
                          {v.mype}
                          <div className="text-xs text-tinta-tenue">{v.fecha}</div>
                        </td>
                        <td className="p-2">{v.sector}</td>
                        <td className="p-2">{v.problemaConfirmado ? "Sí" : "No"}</td>
                        <td className="p-2">{v.entendioResultado}/5</td>
                        <td className="p-2">{v.usariaAlerta ? "Sí" : "No"}</td>
                        <td className="p-2">{CREDITO_LABEL[v.pediriaCredito]}</td>
                        <td className="p-2">
                          <div>{v.comentarios || "—"}</div>
                          {v.cambiosAplicados && <div className="mt-1 text-xs text-andino-dark">Cambio: {v.cambiosAplicados}</div>}
                        </td>
                        <td className="no-print p-2">
                          <button onClick={() => eliminar(v.id)} aria-label="Eliminar" className="text-tinta-tenue hover:text-semaforo-rojo">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function SiNo({ label, valor, onChange }: { label: string; valor: boolean; onChange: (v: boolean) => void }) {
  return (
    <div className="grid gap-1">
      <Label>{label}</Label>
      <div className="flex gap-2">
        {[true, false].map((b) => (
          <button
            type="button"
            key={String(b)}
            onClick={() => onChange(b)}
            className={`h-11 flex-1 rounded-lg border font-semibold ${valor === b ? "border-andino bg-andino text-white" : "border-linea bg-white"}`}
          >
            {b ? "Sí" : "No"}
          </button>
        ))}
      </div>
    </div>
  );
}

function Resumen({ validaciones: v }: { validaciones: Validacion[] }) {
  const n = v.length;
  const pct = (f: (x: Validacion) => boolean) => (n ? Math.round((v.filter(f).length / n) * 100) : 0);
  const prom = n ? v.reduce((a, x) => a + x.entendioResultado, 0) / n : 0;
  const datos: Array<[string, string, number]> = [
    ["Confirmaron el problema", `${pct((x) => x.problemaConfirmado)} %`, pct((x) => x.problemaConfirmado) / 100],
    ["Comprensión del resultado", n ? `${prom.toFixed(1)} / 5` : "—", prom / 5],
    ["Usarían la alerta por WhatsApp", `${pct((x) => x.usariaAlerta)} %`, pct((x) => x.usariaAlerta) / 100],
    ["Pedirían el crédito (sí o con cambios)", `${pct((x) => x.pediriaCredito !== "no")} %`, pct((x) => x.pediriaCredito !== "no") / 100],
  ];
  return (
    <div data-guia="resumen" className="no-print rounded-2xl border border-linea bg-white p-5 shadow-panel">
      <div className="flex items-baseline justify-between gap-2">
        <h2 className="font-display text-lg font-bold text-tinta">Resumen de la validación</h2>
        <span className="text-sm text-tinta-tenue">{n} {n === 1 ? "MYPE" : "MYPE"} registradas</span>
      </div>
      <ul className="mt-4 grid gap-3 sm:grid-cols-2">
        {datos.map(([t, val, f]) => (
          <li key={t}>
            <div className="flex justify-between text-sm">
              <span className="text-tinta-suave">{t}</span>
              <b className="tabular font-semibold text-tinta">{val}</b>
            </div>
            <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-linea">
              <div className="h-full rounded-full bg-andino transition-all duration-700" style={{ width: `${f * 100}%` }} />
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}
