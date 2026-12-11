"use client";
import { SECTORES } from "@ayni/financial-engine";
import { ClipboardCheck, FileDown, Printer, Trash2 } from "lucide-react";
import { useState } from "react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select, Textarea } from "@/components/ui/form";
import { toast } from "@/components/ui/toast";
import { aCsv } from "@/lib/csv";
import { SECTOR_LABEL } from "@/lib/labels";
import { descargarArchivo, fechaLarga } from "@/lib/utils";
import { useValidacion, type RegistroValidacion } from "@/store/useValidacion";

type Borrador = Omit<RegistroValidacion, "id" | "fecha">;
// Sin respuestas precargadas: el formulario empieza vacío.
const VACIO: Borrador = {
  mype: "",
  sector: "",
  problemaConfirmado: "" as RegistroValidacion["problemaConfirmado"],
  problemaDetalle: "",
  comprension: 0,
  utilidadChat: 0,
  utilidadSimulador: 0,
  utilidadPdf: 0,
  intencionUso: "" as RegistroValidacion["intencionUso"],
  comentarios: "",
  cambios: "",
};

function Escala({ id, label, valor, onChange }: { id: string; label: string; valor: number; onChange: (v: number) => void }) {
  return (
    <div className="grid gap-1">
      <Label id={id}>{label}</Label>
      <div className="flex gap-1" role="radiogroup" aria-labelledby={id}>
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            role="radio"
            aria-checked={valor === n}
            onClick={() => onChange(n)}
            className={`h-10 w-10 rounded-lg border text-sm font-semibold ${valor === n ? "border-andino bg-andino text-white" : "border-linea bg-white"}`}
          >
            {n}
          </button>
        ))}
      </div>
    </div>
  );
}

export default function ValidacionPage() {
  const registros = useValidacion((s) => s.registros);
  const agregar = useValidacion((s) => s.agregar);
  const eliminar = useValidacion((s) => s.eliminar);
  const borrarTodo = useValidacion((s) => s.borrarTodo);
  const [f, setF] = useState<Borrador>(VACIO);
  const [confirmar, setConfirmar] = useState<string | null>(null);

  const completo = f.mype.trim() && f.sector && f.problemaConfirmado && f.comprension && f.utilidadChat && f.utilidadSimulador && f.utilidadPdf && f.intencionUso;

  const guardar = (e: React.FormEvent) => {
    e.preventDefault();
    if (!completo) return toast("Complete las preguntas", "Las escalas y respuestas son obligatorias; los comentarios no.", "info");
    agregar({ ...f, id: crypto.randomUUID(), fecha: new Date().toISOString(), mype: f.mype.trim().slice(0, 40) });
    setF(VACIO);
    toast("Registro guardado", "Solo en este navegador.");
  };

  const csv = () =>
    descargarArchivo(
      `validacion-qullqi-masi-${new Date().toISOString().slice(0, 10)}.csv`,
      aCsv(registros as unknown as Array<Record<string, unknown>>, [
        "fecha",
        "mype",
        "sector",
        "problemaConfirmado",
        "problemaDetalle",
        "comprension",
        "utilidadChat",
        "utilidadSimulador",
        "utilidadPdf",
        "intencionUso",
        "comentarios",
        "cambios",
      ]),
      "text/csv;charset=utf-8",
    );

  const prom = (k: "comprension" | "utilidadChat" | "utilidadSimulador" | "utilidadPdf") =>
    registros.length ? (registros.reduce((a, r) => a + r[k], 0) / registros.length).toFixed(1) : "—";

  return (
    <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
      <PageHeader escena="alpaca"
        vista="validacion"
        titulo="Registro de validación"
        descripcion="Evidencia de la prueba con las MYPE de la mesa. Use un alias (sin nombres ni datos personales). Se guarda solo en este navegador y se exporta a CSV o PDF."
        acciones={
          <>
            <Button variant="outline" onClick={csv} disabled={!registros.length}>
              <FileDown /> CSV
            </Button>
            <Button variant="outline" onClick={() => window.print()} disabled={!registros.length}>
              <Printer /> PDF (imprimir)
            </Button>
          </>
        }
      />
      <div className="grid gap-5 lg:grid-cols-[420px_1fr]">
        <Card className="print:hidden">
          <CardHeader>
            <CardTitle>Nueva validación</CardTitle>
            <CardDescription>Registre lo que la MYPE respondió. No se precargan respuestas.</CardDescription>
          </CardHeader>
          <CardContent>
            <form className="grid gap-3" onSubmit={guardar} data-guia="formulario">
              <div className="grid gap-1">
                <Label htmlFor="v-mype">Alias de la MYPE</Label>
                <Input id="v-mype" maxLength={40} placeholder="Ej.: MYPE 1 (mesa 3)" value={f.mype} onChange={(e) => setF({ ...f, mype: e.target.value })} />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="v-sector">Sector</Label>
                <Select id="v-sector" value={f.sector} onChange={(e) => setF({ ...f, sector: e.target.value })}>
                  <option value="">Elegir…</option>
                  {SECTORES.map((s) => (
                    <option key={s} value={SECTOR_LABEL[s]}>
                      {SECTOR_LABEL[s]}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid gap-1">
                <Label htmlFor="v-prob">¿Confirmó el problema?</Label>
                <Select id="v-prob" value={f.problemaConfirmado} onChange={(e) => setF({ ...f, problemaConfirmado: e.target.value as Borrador["problemaConfirmado"] })}>
                  <option value="">Elegir…</option>
                  <option value="si">Sí</option>
                  <option value="parcial">En parte</option>
                  <option value="no">No</option>
                </Select>
                <Input placeholder="¿Qué problema describió? (opcional)" maxLength={200} value={f.problemaDetalle} onChange={(e) => setF({ ...f, problemaDetalle: e.target.value })} />
              </div>
              <Escala id="e1" label="Comprensión del resultado (1–5)" valor={f.comprension} onChange={(v) => setF({ ...f, comprension: v })} />
              <Escala id="e2" label="Utilidad del chat (1–5)" valor={f.utilidadChat} onChange={(v) => setF({ ...f, utilidadChat: v })} />
              <Escala id="e3" label="Utilidad del simulador (1–5)" valor={f.utilidadSimulador} onChange={(v) => setF({ ...f, utilidadSimulador: v })} />
              <Escala id="e4" label="Utilidad del PDF (1–5)" valor={f.utilidadPdf} onChange={(v) => setF({ ...f, utilidadPdf: v })} />
              <div className="grid gap-1">
                <Label htmlFor="v-uso">¿Lo usaría?</Label>
                <Select id="v-uso" value={f.intencionUso} onChange={(e) => setF({ ...f, intencionUso: e.target.value as Borrador["intencionUso"] })}>
                  <option value="">Elegir…</option>
                  <option value="si">Sí</option>
                  <option value="tal_vez">Tal vez</option>
                  <option value="no">No</option>
                </Select>
              </div>
              <div className="grid gap-1">
                <Label htmlFor="v-com">Comentarios (textuales)</Label>
                <Textarea id="v-com" maxLength={600} value={f.comentarios} onChange={(e) => setF({ ...f, comentarios: e.target.value })} />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="v-cam">Cambios aplicados al prototipo</Label>
                <Textarea id="v-cam" maxLength={600} value={f.cambios} onChange={(e) => setF({ ...f, cambios: e.target.value })} />
              </div>
              <Button type="submit" disabled={!completo}>
                <ClipboardCheck /> Guardar registro
              </Button>
            </form>
          </CardContent>
        </Card>
        <div className="grid content-start gap-4">
          <div className="hidden print:block">
            <h1 className="text-xl font-bold">Qullqi Masi · Registro de validación</h1>
            <p className="text-sm">Generado el {fechaLarga()}.</p>
          </div>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
            {[
              ["Registros", String(registros.length)],
              ["Comprensión", prom("comprension")],
              ["Chat", prom("utilidadChat")],
              ["Simulador", prom("utilidadSimulador")],
              ["PDF", prom("utilidadPdf")],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl border border-linea bg-white p-3">
                <div className="text-xs text-tinta-suave">{k}</div>
                <div className="tabular font-display text-2xl font-bold">{v}</div>
              </div>
            ))}
          </div>
          {registros.length === 0 ? (
            <p className="rounded-xl bg-arena p-4 text-sm text-tinta-suave">Aún no hay registros. Complete el formulario con cada MYPE de la mesa.</p>
          ) : (
            registros.map((r) => (
              <Card key={r.id}>
                <CardHeader className="flex-row items-start justify-between gap-2">
                  <div>
                    <CardTitle>{r.mype}</CardTitle>
                    <CardDescription>
                      {r.sector} · {new Date(r.fecha).toLocaleString("es-PE", { timeZone: "America/Lima" })}
                    </CardDescription>
                  </div>
                  {confirmar === r.id ? (
                    <span className="print:hidden">
                      <Button size="sm" variant="destructive" onClick={() => (eliminar(r.id), setConfirmar(null))}>
                        Eliminar
                      </Button>
                      <Button size="sm" variant="ghost" onClick={() => setConfirmar(null)}>
                        No
                      </Button>
                    </span>
                  ) : (
                    <Button size="icon" variant="ghost" aria-label="Eliminar" className="print:hidden" onClick={() => setConfirmar(r.id)}>
                      <Trash2 />
                    </Button>
                  )}
                </CardHeader>
                <CardContent className="grid gap-1 text-sm">
                  <div>
                    Problema confirmado: <b>{r.problemaConfirmado}</b> {r.problemaDetalle && `— ${r.problemaDetalle}`}
                  </div>
                  <div>
                    Comprensión {r.comprension}/5 · chat {r.utilidadChat}/5 · simulador {r.utilidadSimulador}/5 · PDF {r.utilidadPdf}/5 · uso: <b>{r.intencionUso}</b>
                  </div>
                  {r.comentarios && <div>Comentarios: «{r.comentarios}»</div>}
                  {r.cambios && <div>Cambios: {r.cambios}</div>}
                </CardContent>
              </Card>
            ))
          )}
          {registros.length > 0 &&
            (confirmar === "todo" ? (
              <div className="flex gap-2 print:hidden">
                <Button variant="destructive" onClick={() => (borrarTodo(), setConfirmar(null))}>
                  Confirmar: borrar todos
                </Button>
                <Button variant="ghost" onClick={() => setConfirmar(null)}>
                  Cancelar
                </Button>
              </div>
            ) : (
              <Button variant="outline" className="w-fit print:hidden" onClick={() => setConfirmar("todo")}>
                <Trash2 /> Borrar todos los registros
              </Button>
            ))}
        </div>
      </div>
    </main>
  );
}
