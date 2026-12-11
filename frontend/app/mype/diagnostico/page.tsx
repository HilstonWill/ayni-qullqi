"use client";
import Link from "next/link";
import { DiagnosticoPanel, ReglasList } from "@/components/mype/Resultados";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEvaluacionMype, useSupuestos } from "@/lib/hooks";

export default function DiagnosticoPage() {
  const ev = useEvaluacionMype();
  const s = useSupuestos();
  return (
    <>
      <PageHeader
        vista="diagnostico"
        titulo="Por qué tiene este color"
        descripcion="Revisamos 5 cosas: su dinero disponible, lo que gana, si puede pagar su deuda, si anota sus cuentas y si está preparado. No es una calificación del banco."
      />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardContent className="pt-4">
            <DiagnosticoPanel d={ev.diagnostico} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Cómo se decide el color</CardTitle>
            <CardDescription>Umbrales configurables en <Link href="/supuestos" className="underline">Supuestos</Link>.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <p>
              <b className="text-semaforo-rojo">Rojo:</b> hay déficit mensual o el margen no cubre la cuota.
            </p>
            <p>
              <b className="text-semaforo-ambarTexto">Ámbar:</b> el flujo no es negativo, pero la reserva cubre menos de {s.umbralReservaMeses} mes(es) de gastos inevitables, la
              cobertura de deuda es menor que {s.umbralCobertura}, o faltan registros/preparación (cuando se declararon en «No»).
            </p>
            <p>
              <b className="text-semaforo-verde">Verde:</b> flujo positivo, cobertura adecuada y reserva suficiente.
            </p>
            <p className="text-tinta-suave">Si falta un dato esencial, el resultado es «incompleto». Ser informal no baja el semáforo.</p>
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Recomendaciones</CardTitle>
          </CardHeader>
          <CardContent>
            <ReglasList reglas={ev.reglas} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
