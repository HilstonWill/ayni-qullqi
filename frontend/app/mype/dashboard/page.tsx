"use client";
import { ESCENARIOS, soles, textoMeses } from "@ayni/financial-engine";
import { Banknote, CalendarClock, HandCoins, Landmark, PiggyBank, TrendingDown, Wallet } from "lucide-react";
import Link from "next/link";
import { useMemo } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { Kpi } from "@/components/Kpi";
import { CajaChart } from "@/components/mype/Resultados";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useEvaluacionMype } from "@/lib/hooks";
import { ESCENARIO_LABEL, PERIODO_LABEL } from "@/lib/labels";
import { useMype } from "@/store/mype";
import { useDemo } from "@/store/useDemo";
import { useModo } from "@/store/useModo";

export default function DashboardPage() {
  const ev = useEvaluacionMype();
  const e = useMype((s) => s.entrada);
  const ventas = useMype((s) => s.ventas);
  const gastos = useMype((s) => s.gastos);
  const periodo = useDemo((s) => s.periodo);
  const modo = useModo((s) => s.modo);
  const ind = ev.diagnostico.indicadores;

  const barras = useMemo(
    () =>
      ev.escenarios
        ? ESCENARIOS.map((id) => {
            const x = ev.escenarios![id];
            return { escenario: ESCENARIO_LABEL[id], Ingresos: Math.round(x.ventas), Egresos: Math.round(x.costosVariables + x.costosFijos + (e.cuotaActual ?? 0)) };
          })
        : [],
    [ev.escenarios, e.cuotaActual],
  );

  const registrado = useMemo(() => {
    const m = new Map<string, { mes: string; Ventas: number; Gastos: number }>();
    for (const v of ventas) {
      const k = v.fecha.slice(0, 7);
      m.set(k, { ...(m.get(k) ?? { mes: k, Ventas: 0, Gastos: 0 }), Ventas: (m.get(k)?.Ventas ?? 0) + v.importe });
    }
    for (const g of gastos) {
      const k = g.fecha.slice(0, 7);
      const x = m.get(k) ?? { mes: k, Ventas: 0, Gastos: 0 };
      m.set(k, { ...x, Gastos: x.Gastos + g.importe });
    }
    return [...m.values()].sort((a, b) => a.mes.localeCompare(b.mes));
  }, [ventas, gastos]);

  return (
    <>
      <PageHeader
        vista="dashboard"
        titulo="Mis números en gráficos"
        descripcion={`Fuente: datos declarados (${modo === "demo" ? "MYPE ficticia" : "su dispositivo"}) · Período de referencia: mes normal · Alerta: ${PERIODO_LABEL[periodo]}.`}
      />
      {!ind ? (
        <Card>
          <CardContent className="p-6 text-sm">
            Faltan datos esenciales ({ev.diagnostico.faltantes.join(", ")}). <Link className="font-semibold text-andino underline" href="/mype/perfil">Completar perfil</Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-5">
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" data-guia="kpis">
            <Kpi label="Ventas del mes" tipo="soles" valor={ind.ventas} icono={<Banknote />} pie="Declarado (mes normal)" />
            <Kpi label="Costos totales" tipo="soles" valor={ind.costosVariables + ind.costosFijos} icono={<TrendingDown />} pie={`Variables ${soles(ind.costosVariables)} + fijos ${soles(ind.costosFijos)}`} />
            <Kpi label="Flujo libre" tipo="soles" valor={ind.flujoLibre} icono={<Wallet />} tono={ind.flujoLibre < 0 ? "rojo" : "verde"} pie="Después de costos y cuota" />
            <Kpi label="Caja" tipo="soles" valor={ind.cajaEfectiva} icono={<PiggyBank />} pie="Efectivo y ahorros" />
            <Kpi label="Deuda total" tipo="soles" valor={e.deudaTotal ?? 0} icono={<Landmark />} pie={e.deudaTotal == null ? "No declarada" : "Declarada"} />
            <Kpi label="Cuota actual" tipo="soles" valor={e.cuotaActual ?? 0} icono={<CalendarClock />} pie={`Cuota nueva máx. estimada: ${soles(ind.capacidadNuevaCuota)}`} />
            <Kpi
              label="Cuota del crédito simulado"
              tipo="soles"
              valor={ev.financiamiento.cuota ?? 0}
              icono={<HandCoins />}
              tono="acento"
              pie={ev.financiamiento.cuota === null ? "Sin crédito sugerido" : `${soles(ev.financiamiento.monto)} a ${ev.financiamiento.plazoMeses} meses`}
            />
            <Kpi
              label="Autonomía sin ventas"
              valor={ind.autonomiaSinVentasMeses ?? 0}
              sufijo={Math.round(ind.autonomiaSinVentasMeses ?? 0) === 1 ? " mes" : " meses"}
              icono={<CalendarClock />}
              pie={ind.autonomiaSinVentasMeses === null ? "Sin gastos inevitables" : textoMeses(ind.autonomiaSinVentasMeses)}
            />
          </div>
          <div className="grid gap-5 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Ingresos y egresos por escenario</CardTitle>
                <CardDescription>Mensual, con los supuestos del riesgo elegido.</CardDescription>
              </CardHeader>
              <CardContent style={{ height: 280 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barras}>
                    <CartesianGrid stroke="#EEF2F7" vertical={false} />
                    <XAxis dataKey="escenario" tickLine={false} />
                    <YAxis width={56} tickFormatter={(v: number) => v.toLocaleString("es-PE")} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(v) => soles(Number(v))} />
                    <Legend />
                    <Bar dataKey="Ingresos" fill="#1D4ED8" radius={[4, 4, 0, 0]} />
                    <Bar dataKey="Egresos" fill="#0D9488" radius={[4, 4, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Caja proyectada</CardTitle>
                <CardDescription>Mes a mes en los tres escenarios.</CardDescription>
              </CardHeader>
              <CardContent>{ev.escenarios && <CajaChart escenarios={ev.escenarios} />}</CardContent>
            </Card>
          </div>
          <Card>
            <CardHeader>
              <CardTitle>Movimientos registrados</CardTitle>
              <CardDescription>
                Solo lo que usted anotó en Ventas y Gastos. No se inventa histórico ni se suma a sus datos declarados.
              </CardDescription>
            </CardHeader>
            <CardContent style={{ height: registrado.length ? 240 : undefined }}>
              {registrado.length ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={registrado}>
                    <CartesianGrid stroke="#EEF2F7" vertical={false} />
                    <XAxis dataKey="mes" tickLine={false} />
                    <YAxis width={56} axisLine={false} tickLine={false} />
                    <Tooltip formatter={(v) => soles(Number(v))} />
                    <Legend />
                    <Bar dataKey="Ventas" fill="#1D4ED8" />
                    <Bar dataKey="Gastos" fill="#0D9488" />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-sm text-tinta-suave">
                  Aún no hay movimientos. Puede anotarlos en <Link className="font-semibold text-andino underline" href="/mype/ventas">Ventas</Link> y{" "}
                  <Link className="font-semibold text-andino underline" href="/mype/gastos">Gastos</Link>.
                </p>
              )}
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}
