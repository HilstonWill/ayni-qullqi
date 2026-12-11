"use client";
import { soles } from "@ayni/financial-engine";
import { CampoNumero } from "@/components/mype/CampoNumero";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEvaluacionMype } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useMype } from "@/store/mype";

function Fila({ k, v, negrita, falta }: { k: string; v: number | null | undefined; negrita?: boolean; falta?: boolean }) {
  return (
    <div className={cn("flex justify-between border-b border-linea py-1.5 text-sm", negrita && "font-bold")}>
      <span className={cn(falta && "text-tinta-tenue")}>{k}</span>
      <span className="tabular">{v === null || v === undefined ? "no declarado" : soles(v)}</span>
    </div>
  );
}

export default function BalancePage() {
  const ev = useEvaluacionMype();
  const e = useMype((s) => s.entrada);
  const b = useMype((s) => s.balance);
  const setB = useMype((s) => s.setBalance);
  const setE = useMype((s) => s.setEntrada);
  const ind = ev.diagnostico.indicadores;

  const activos = [ind?.cajaEfectiva ?? e.cajaDisponible, e.inventario, e.cuentasPorCobrar, b.activoFijo, b.otrosActivos];
  const pasivos = [e.cuentasPorPagar, e.deudaTotal, b.otrosPasivos];
  const suma = (xs: Array<number | null | undefined>) => xs.reduce<number>((a, x) => a + (x ?? 0), 0);
  const parcial = [...activos, ...pasivos].some((x) => x === null || x === undefined);

  return (
    <>
      <PageHeader
        vista="balance"
        titulo="Balance estimado"
        descripcion="Separa el flujo de caja del mes de la situación patrimonial estimada. Es una herramienta orientativa: no es un libro contable ni un registro electrónico SUNAT."
      />
      <div className="grid gap-5 lg:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle>Flujo de caja (mes normal)</CardTitle>
            <CardDescription>Lo que entra y sale en un mes.</CardDescription>
          </CardHeader>
          <CardContent>
            {ind ? (
              <>
                <Fila k="Ventas" v={ind.ventas} />
                <Fila k="− Costos variables" v={ind.costosVariables} />
                <Fila k="− Costos fijos" v={ind.costosFijos} />
                <Fila k="= Margen operativo" v={ind.margenOperativo} negrita />
                <Fila k="− Cuota actual" v={e.cuotaActual} />
                <Fila k="= Flujo libre" v={ind.flujoLibre} negrita />
              </>
            ) : (
              <p className="text-sm text-tinta-suave">Faltan datos esenciales para el flujo.</p>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Situación patrimonial estimada</CardTitle>
            <CardDescription>{parcial ? "Parcial: faltan partidas (no se asumen como cero en la interpretación)." : "Con todas las partidas declaradas."}</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="mb-1 text-xs font-semibold uppercase text-tinta-tenue">Activos</div>
            <Fila k="Caja" v={activos[0]} />
            <Fila k="Inventario" v={e.inventario} falta={e.inventario == null} />
            <Fila k="Cuentas por cobrar" v={e.cuentasPorCobrar} falta={e.cuentasPorCobrar == null} />
            <Fila k="Activo fijo (equipos, local)" v={b.activoFijo} falta={b.activoFijo == null} />
            <Fila k="Otros activos" v={b.otrosActivos} falta={b.otrosActivos == null} />
            <Fila k="Total activos" v={suma(activos)} negrita />
            <div className="mb-1 mt-3 text-xs font-semibold uppercase text-tinta-tenue">Pasivos</div>
            <Fila k="Cuentas por pagar" v={e.cuentasPorPagar} falta={e.cuentasPorPagar == null} />
            <Fila k="Deuda con entidades" v={e.deudaTotal} falta={e.deudaTotal == null} />
            <Fila k="Otros pasivos" v={b.otrosPasivos} falta={b.otrosPasivos == null} />
            <Fila k="Total pasivos" v={suma(pasivos)} negrita />
            <div className="mt-3 rounded-lg bg-andino-wash p-2">
              <Fila k={`Patrimonio estimado${parcial ? " (parcial)" : ""}`} v={suma(activos) - suma(pasivos)} negrita />
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Completar partidas</CardTitle>
            <CardDescription>Opcionales. Use «No sé» si no conoce el valor.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <CampoNumero label="Inventario" prefijo="S/" valor={e.inventario ?? null} onChange={(v) => setE({ inventario: v })} />
            <CampoNumero label="Cuentas por cobrar" prefijo="S/" valor={e.cuentasPorCobrar ?? null} onChange={(v) => setE({ cuentasPorCobrar: v })} />
            <CampoNumero label="Activo fijo" prefijo="S/" valor={b.activoFijo} onChange={(v) => setB({ activoFijo: v })} />
            <CampoNumero label="Otros activos" prefijo="S/" valor={b.otrosActivos} onChange={(v) => setB({ otrosActivos: v })} />
            <CampoNumero label="Cuentas por pagar" prefijo="S/" valor={e.cuentasPorPagar ?? null} onChange={(v) => setE({ cuentasPorPagar: v })} />
            <CampoNumero label="Deuda con entidades" prefijo="S/" valor={e.deudaTotal ?? null} onChange={(v) => setE({ deudaTotal: v })} />
            <CampoNumero label="Otros pasivos" prefijo="S/" valor={b.otrosPasivos} onChange={(v) => setB({ otrosPasivos: v })} />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
