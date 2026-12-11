"use client";
import { CheckCircle2, Circle } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useMype } from "@/store/mype";

const PASOS = [
  { id: "registros", t: "Llevar registros de ventas y gastos", d: "Cuaderno o la sección Ventas/Gastos. Es el primer paso y no requiere trámites." },
  { id: "separar", t: "Separar el dinero del negocio", d: "Una cajita o cuenta solo para el negocio." },
  { id: "ruc", t: "Obtener el RUC", d: "Consulte el régimen más simple para su tamaño en los canales oficiales de SUNAT." },
  { id: "comprobantes", t: "Emitir comprobantes", d: "Boletas o facturas según su régimen; los comprobantes sustentan sus ventas." },
  { id: "cuenta", t: "Abrir una cuenta empresarial", d: "Facilita cobros digitales y construye historial." },
  { id: "documentos", t: "Ordenar documentos", d: "Licencia municipal, contratos de alquiler, constancias de posesión, según su actividad." },
];

export default function FormalizacionPage() {
  const hechos = useMype((s) => s.formalizacionHecha);
  const toggle = useMype((s) => s.toggleFormalizacion);
  return (
    <>
      <PageHeader
        vista="formalizacion"
        titulo="Formalización progresiva"
        descripcion="Lista de avance a su ritmo. Esta app no realiza trámites reales y no excluye a negocios informales."
      />
      <Card>
        <CardHeader>
          <CardTitle>
            {hechos.length} de {PASOS.length} pasos
          </CardTitle>
          <CardDescription>Marque lo que ya tiene. Se guarda con sus datos de este modo.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="mb-4 h-2 overflow-hidden rounded-full bg-linea">
            <div className="h-full bg-andino transition-all" style={{ width: `${(hechos.length / PASOS.length) * 100}%` }} />
          </div>
          <ol className="grid gap-2">
            {PASOS.map((p, i) => {
              const ok = hechos.includes(p.id);
              return (
                <li key={p.id}>
                  <button type="button" onClick={() => toggle(p.id)} aria-pressed={ok} className="flex w-full items-start gap-3 rounded-xl border border-linea bg-white p-3 text-left hover:border-andino">
                    {ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-semaforo-verde" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-tinta-tenue" />}
                    <span>
                      <span className="font-semibold">
                        {i + 1}. {p.t}
                      </span>
                      <span className="block text-sm text-tinta-suave">{p.d}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </CardContent>
      </Card>
    </>
  );
}
