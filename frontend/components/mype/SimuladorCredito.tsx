"use client";
import { creditoSchema, simularCredito, soles } from "@ayni/financial-engine";
import { useMemo, useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CampoNumero } from "./CampoNumero";

export function SimuladorCredito({ inicial }: { inicial: { monto: number; tea: number; plazoMeses: number; graciaMeses: number } }) {
  const [v, setV] = useState({ ...inicial, comisiones: 0, seguros: 0 });
  const [verTodo, setVerTodo] = useState(false);
  const r = useMemo(() => {
    const p = creditoSchema.safeParse(v);
    return p.success ? { ok: true as const, sim: simularCredito(p.data) } : { ok: false as const, error: p.error.issues[0]?.message ?? "Datos inválidos" };
  }, [v]);
  const num = (x: number | null) => x ?? 0;
  return (
    <Card data-guia="simulador">
      <CardHeader>
        <CardTitle>Simulador de crédito</CardTitle>
        <CardDescription>Sistema francés. En la gracia total los intereses se capitalizan. TEA no es TCEA. Sin ofertas reales.</CardDescription>
      </CardHeader>
      <CardContent className="grid gap-4">
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
          <CampoNumero label="Monto" prefijo="S/" valor={v.monto} onChange={(x) => setV({ ...v, monto: num(x) })} permitirNoSe={false} />
          <CampoNumero label="TEA" sufijo="%" porcentaje valor={v.tea} onChange={(x) => setV({ ...v, tea: num(x) })} permitirNoSe={false} />
          <CampoNumero label="Plazo (meses)" valor={v.plazoMeses} onChange={(x) => setV({ ...v, plazoMeses: Math.round(num(x)) })} permitirNoSe={false} />
          <CampoNumero label="Gracia (meses)" valor={v.graciaMeses} onChange={(x) => setV({ ...v, graciaMeses: Math.round(num(x)) })} permitirNoSe={false} />
          <CampoNumero label="Comisiones (si las declara)" prefijo="S/" valor={v.comisiones} onChange={(x) => setV({ ...v, comisiones: num(x) })} permitirNoSe={false} />
          <CampoNumero label="Seguros (si los declara)" prefijo="S/" valor={v.seguros} onChange={(x) => setV({ ...v, seguros: num(x) })} permitirNoSe={false} />
        </div>
        {!r.ok ? (
          <p className="rounded-lg bg-[#FBEAE8] p-3 text-sm text-semaforo-rojo">{r.error}</p>
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
              {[
                ["Cuota mensual", soles(r.sim.cuota, 2)],
                ["Total pagado", soles(r.sim.totalPagado, 2)],
                ["Intereses", soles(r.sim.totalIntereses, 2)],
                ["Tasa mensual", `${(r.sim.tasaMensual * 100).toLocaleString("es-PE", { maximumFractionDigits: 3 })} %`],
              ].map(([k, x]) => (
                <div key={k} className="rounded-lg bg-andino-wash p-2">
                  <div className="text-xs text-tinta-suave">{k}</div>
                  <div className="tabular font-bold">{x}</div>
                </div>
              ))}
            </div>
            {v.graciaMeses > 0 && (
              <p className="text-xs text-tinta-suave">
                Tras {v.graciaMeses} mes(es) de gracia, la deuda sube a {soles(r.sim.principalEfectivo, 2)} y se paga en {v.plazoMeses - v.graciaMeses} cuotas.
              </p>
            )}
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <caption className="sr-only">Cronograma de pagos</caption>
                <thead className="text-right text-xs text-tinta-suave">
                  <tr>
                    <th className="py-1 text-left">Mes</th>
                    <th>Saldo inicial</th>
                    <th>Interés</th>
                    <th>Amortización</th>
                    <th>Cuota</th>
                    <th>Saldo final</th>
                  </tr>
                </thead>
                <tbody className="tabular text-right">
                  {(verTodo ? r.sim.cronograma : r.sim.cronograma.slice(0, 6)).map((f) => (
                    <tr key={f.mes} className="border-t border-linea">
                      <td className="py-1 text-left">
                        {f.mes}
                        {f.enGracia && <span className="ml-1 text-xs text-terracota">gracia</span>}
                      </td>
                      <td>{soles(f.saldoInicial, 2)}</td>
                      <td>{soles(f.interes, 2)}</td>
                      <td>{soles(f.amortizacion, 2)}</td>
                      <td className="font-semibold">{soles(f.cuota, 2)}</td>
                      <td>{soles(f.saldoFinal, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {r.sim.cronograma.length > 6 && (
                <button className="mt-2 text-sm font-semibold text-andino underline" onClick={() => setVerTodo(!verTodo)}>
                  {verTodo ? "Ver menos" : `Ver las ${r.sim.cronograma.length} cuotas`}
                </button>
              )}
            </div>
          </>
        )}
      </CardContent>
    </Card>
  );
}
