"use client";
import { CheckCircle2, Circle, FileDown, Loader2, Printer } from "lucide-react";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { usePasaporte } from "@/components/report/usePasaporte";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEvaluacionMype } from "@/lib/hooks";
import { useMype } from "@/store/mype";

export default function PasaportePage() {
  const ev = useEvaluacionMype();
  const { descargar, imprimir, generando } = usePasaporte();
  const e = useMype((s) => s.entrada);
  const perfil = useMype((s) => s.perfil);
  const ventas = useMype((s) => s.ventas.length);
  const sensibles = useMype((s) => s.riesgosSensibles);
  const incluir = useMype((s) => s.incluirSensiblesEnPdf);
  const setIncluir = useMype((s) => s.setIncluirSensibles);

  // Lo que suelen pedir los analistas a una microempresa (orientativo; cada entidad tiene sus requisitos).
  const lista: Array<[boolean, string, string, string]> = [
    [ev.diagnostico.estado === "completo", "Sus 5 datos del negocio", "Ventas, costos, gastos, cuota y ahorro.", "/mype/perfil"],
    [e.registraVentas === true || ventas > 0, "Registro de ventas", "Cuaderno o la sección «Mis cuentas». Ayuda aunque sea informal.", "/mype/ventas"],
    [e.formalizacion === "formal", "Boletas o comprobantes", "Si tiene RUC, sus comprobantes respaldan sus ventas.", "/mype/formalizacion"],
    [!!e.ultimoCreditoMonto, "Historial de pagos", "Un crédito anterior pagado a tiempo es lo que más pesa.", "/mype/perfil"],
    [e.inventario != null, "Patrimonio e inventario", "Lo que tiene: mercadería, equipos, maquinaria.", "/mype/balance"],
    [perfil.garante === true || (perfil.socios ?? 0) > 0, "Garante o socios", "Para montos mayores, algunas entidades lo piden.", "/mype/perfil"],
  ];
  const listos = lista.filter(([ok]) => ok).length;

  return (
    <>
      <PageHeader
        vista="pasaporte"
        titulo="Mi carpeta para la entidad"
        descripcion="Un PDF ordenado con su negocio, sus números y cuánto puede pagar. Se crea en su equipo; no se sube a internet."
        acciones={
          <>
            <Button size="lg" onClick={descargar} disabled={generando} data-guia="descargar">
              {generando ? <Loader2 className="animate-spin" /> : <FileDown />} Descargar PDF
            </Button>
            <Button size="lg" variant="outline" onClick={imprimir} disabled={generando}>
              <Printer /> Imprimir
            </Button>
          </>
        }
      />
      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>
              Lo que suele pedir el analista · {listos} de {lista.length}
            </CardTitle>
            <CardDescription>Orientativo: cada entidad tiene sus propios requisitos. Para microempresas muchas veces basta con boletas o historial.</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="grid gap-2">
              {lista.map(([ok, t, d, href]) => (
                <li key={t}>
                  <Link href={href} className="flex items-start gap-3 rounded-xl border border-linea p-3 hover:border-andino">
                    {ok ? <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-semaforo-verde" /> : <Circle className="mt-0.5 h-5 w-5 shrink-0 text-tinta-tenue" />}
                    <span>
                      <span className="font-semibold">{t}</span>
                      <span className="block text-sm text-tinta-suave">{d}</span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Su privacidad</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            <p>El PDF se arma en su navegador. Nadie más lo ve hasta que usted lo entregue.</p>
            <p className="text-tinta-suave">Es información declarada por usted. No es una aprobación de crédito.</p>
            {sensibles.length > 0 && (
              <label className="inline-flex items-start gap-2">
                <input type="checkbox" className="mt-1 h-4 w-4 accent-andino" checked={incluir} onChange={(ev) => setIncluir(ev.target.checked)} />
                Incluir los temas delicados que marqué (por defecto no se incluyen).
              </label>
            )}
          </CardContent>
        </Card>
      </div>
    </>
  );
}
