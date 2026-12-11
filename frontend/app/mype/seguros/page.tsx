"use client";
import { SEGUROS } from "@ayni/financial-engine";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { RIESGO_LABEL } from "@/lib/labels";
import { useMype } from "@/store/mype";

export default function SegurosPage() {
  const riesgo = useMype((s) => s.riesgo);
  const sector = useMype((s) => s.entrada.sector);
  const orden = [...SEGUROS].sort((a, b) => Number(b.riesgos.includes(riesgo) || b.sectores.includes(sector)) - Number(a.riesgos.includes(riesgo) || a.sectores.includes(sector)));
  return (
    <>
      <PageHeader
        vista="seguros"
        titulo="Orientación sobre seguros"
        descripcion="Qué preguntar antes de contratar. Ayni Qullqi no vende ni contrata seguros, y no garantiza ninguna cobertura (tampoco ante extorsión)."
      />
      <div className="grid gap-4 md:grid-cols-2">
        {orden.map((s) => {
          const pertinente = s.riesgos.includes(riesgo) || s.sectores.includes(sector);
          return (
            <Card key={s.id} className={pertinente ? "border-andino" : ""}>
              <CardHeader>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle>{s.nombre}</CardTitle>
                  {pertinente && <Badge>Pertinente para usted</Badge>}
                  {s.estadoVerificacion === "pendiente" && <Badge variant="outline">Pendiente de verificación</Badge>}
                </div>
                <CardDescription>{s.finalidad}</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-2 text-sm">
                <div className="text-xs text-tinta-suave">Riesgos relacionados: {s.riesgos.map((r) => RIESGO_LABEL[r]).join(", ")}</div>
                <div>
                  <div className="font-semibold">Exclusiones frecuentes</div>
                  <ul className="list-disc pl-5">
                    {s.exclusionesComunes.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <div className="font-semibold">Preguntas para la aseguradora</div>
                  <ul className="list-disc pl-5">
                    {s.preguntasAseguradora.map((x) => (
                      <li key={x}>{x}</li>
                    ))}
                  </ul>
                </div>
                <p className="text-xs text-tinta-tenue">Fuente: {s.fuente}</p>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </>
  );
}
