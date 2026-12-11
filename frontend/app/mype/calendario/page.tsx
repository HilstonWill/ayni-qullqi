"use client";
import { soles } from "@ayni/financial-engine";
import { CalendarCheck, CalendarX } from "lucide-react";
import Link from "next/link";
import { CampoNumero } from "@/components/mype/CampoNumero";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { calcularCalendario, MESES, MESES_LARGO, textoMesesAlta } from "@/lib/calendario";
import { useEvaluacionMype } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useMype } from "@/store/mype";
import { useState } from "react";

const lista = (meses: number[]) => {
  const n = meses.map((m) => MESES_LARGO[m - 1]!);
  return n.length <= 1 ? (n[0] ?? "") : `${n.slice(0, -1).join(", ")} y ${n.at(-1)}`;
};

export default function CalendarioPage() {
  const ev = useEvaluacionMype();
  const perfil = useMype((s) => s.perfil);
  const e = useMype((s) => s.entrada);
  const setPerfil = useMype((s) => s.setPerfil);
  const cuotaSimulada = ev.financiamiento.decision === "credito_sugerido" ? (ev.financiamiento.cuota ?? 0) : 0;
  const [conCredito, setConCredito] = useState(true);

  const mesesAlta = perfil.mesesAlta ?? [];
  const alternar = (m: number) => {
    const nuevos = mesesAlta.includes(m) ? mesesAlta.filter((x) => x !== m) : [...mesesAlta, m].sort((a, b) => a - b);
    setPerfil({ mesesAlta: nuevos, temporadaAlta: textoMesesAlta(nuevos) });
  };

  const completos = e.ventasMensuales !== null && e.costosVariablesPct !== null && e.costosFijosMensuales !== null && e.cuotaActual !== null;

  return (
    <>
      <PageHeader
        vista="calendario"
        titulo="Calendario de pagos"
        descripcion="Si vende más en unos meses que en otros, vea mes a mes si le alcanza para la cuota y cuánto guardar en los meses buenos."
      />
      {!completos ? (
        <Card>
          <CardContent className="py-6 text-[15px]">
            Primero complete sus 5 datos en <Link href="/mype/perfil" className="font-semibold text-andino underline">Mis datos</Link>.
          </CardContent>
        </Card>
      ) : (
        <Contenido
          mesesAlta={mesesAlta}
          alternar={alternar}
          ventasAlta={perfil.ventasAlta}
          ventasBaja={perfil.ventasBaja}
          setVentas={(k, v) => setPerfil({ [k]: v })}
          ventasNormal={e.ventasMensuales!}
          cv={e.costosVariablesPct!}
          fijos={e.costosFijosMensuales!}
          cuotaActual={e.cuotaActual!}
          cuotaSimulada={cuotaSimulada}
          conCredito={conCredito}
          setConCredito={setConCredito}
        />
      )}
    </>
  );
}

function Contenido(p: {
  mesesAlta: number[];
  alternar: (m: number) => void;
  ventasAlta: number | null | undefined;
  ventasBaja: number | null | undefined;
  setVentas: (k: "ventasAlta" | "ventasBaja", v: number | null) => void;
  ventasNormal: number;
  cv: number;
  fijos: number;
  cuotaActual: number;
  cuotaSimulada: number;
  conCredito: boolean;
  setConCredito: (v: boolean) => void;
}) {
  const r = calcularCalendario({
    mesesAlta: p.mesesAlta,
    ventasNormal: p.ventasNormal,
    ventasAlta: p.ventasAlta,
    ventasBaja: p.ventasBaja,
    costosVariablesPct: p.cv,
    costosFijos: p.fijos,
    cuotaActual: p.cuotaActual,
    cuotaNueva: p.conCredito ? p.cuotaSimulada : 0,
  });
  const maximo = Math.max(...r.meses.map((m) => Math.abs(m.flujo)), 1);
  const primerAlto = p.mesesAlta[0];

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
        <Card data-guia="meses">
          <CardHeader>
            <CardTitle>¿En qué meses vende más?</CardTitle>
            <CardDescription>Toque sus meses de temporada alta. Los demás cuentan como temporada baja.</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {MESES.map((nombre, i) => {
                const on = p.mesesAlta.includes(i + 1);
                return (
                  <button
                    key={nombre}
                    type="button"
                    aria-pressed={on}
                    onClick={() => p.alternar(i + 1)}
                    className={cn(
                      "min-h-11 rounded-xl border text-[15px] font-semibold transition",
                      on ? "border-andino bg-andino text-white" : "border-linea bg-white text-tinta-suave hover:bg-andino-wash",
                    )}
                  >
                    {nombre}
                  </button>
                );
              })}
            </div>
            <p className="mt-3 text-sm text-tinta-suave">
              {p.mesesAlta.length ? `Temporada alta: ${textoMesesAlta(p.mesesAlta)}.` : "Sin temporada marcada: todos los meses se calculan como un mes normal."}
            </p>
          </CardContent>
        </Card>
        <Card data-guia="ventas">
          <CardHeader>
            <CardTitle>¿Cuánto vende en cada temporada?</CardTitle>
            <CardDescription>Si no sabe, deje vacío: usamos su mes normal ({soles(p.ventasNormal)}).</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            <CampoNumero label="Ventas de un mes de temporada alta" prefijo="S/" valor={p.ventasAlta ?? null} onChange={(v) => p.setVentas("ventasAlta", v)} />
            <CampoNumero label="Ventas de un mes de temporada baja" prefijo="S/" valor={p.ventasBaja ?? null} onChange={(v) => p.setVentas("ventasBaja", v)} />
            {p.cuotaSimulada > 0 && (
              <label className="flex items-center gap-2 text-[15px]">
                <input type="checkbox" className="h-5 w-5 accent-andino" checked={p.conCredito} onChange={(ev) => p.setConCredito(ev.target.checked)} />
                Sumar la cuota del crédito simulado ({soles(p.cuotaSimulada)} al mes)
              </label>
            )}
          </CardContent>
        </Card>
      </div>

      <Card data-guia="meses-calc">
        <CardHeader>
          <CardTitle>Lo que le queda cada mes</CardTitle>
          <CardDescription>Después de costos, gastos fijos y cuotas. En rojo, los meses en que no alcanza.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-6 gap-2 sm:grid-cols-12">
            {r.meses.map((m) => {
              const alto = Math.max(6, Math.round((Math.abs(m.flujo) / maximo) * 96));
              const neg = m.flujo < 0;
              return (
                <div key={m.mes} className="flex flex-col items-center gap-1" title={`${MESES_LARGO[m.mes - 1]}: ${soles(m.flujo)}`}>
                  <div className="flex h-24 w-full items-end justify-center">
                    <div className={cn("w-full max-w-9 rounded-t-md", neg ? "bg-semaforo-rojo" : m.alta ? "bg-andino" : "bg-andino-light")} style={{ height: alto }} />
                  </div>
                  <span className={cn("tabular text-[11px] font-semibold", neg ? "text-semaforo-rojo" : "text-tinta")}>{soles(m.flujo).replace("S/ ", "")}</span>
                  <span className={cn("text-xs", m.alta ? "font-bold text-andino-dark" : "text-tinta-suave")}>{MESES[m.mes - 1]}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-3 text-xs text-tinta-suave">Azul fuerte: temporada alta · azul claro: temporada baja · rojo: no alcanza. Montos en soles.</p>
        </CardContent>
      </Card>

      <Card data-guia="plan" className={cn("border-2", r.mesesDeficit.length ? "border-semaforo-ambar" : "border-semaforo-verde")}>
        <CardContent className="grid gap-3 py-5 text-[16px]">
          {r.mesesDeficit.length === 0 ? (
            <div className="flex gap-3">
              <CalendarCheck className="h-7 w-7 shrink-0 text-semaforo-verde" />
              <p>
                <b>Todos los meses le alcanza.</b> En el año le quedarían unos {soles(r.flujoAnual)}. Igual conviene guardar una parte en los meses buenos para una emergencia.
              </p>
            </div>
          ) : (
            <>
              <div className="flex gap-3">
                <CalendarX className="h-7 w-7 shrink-0 text-semaforo-ambar" />
                <p>
                  <b>
                    En {lista(r.mesesDeficit)} no le alcanzaría: faltan {soles(r.faltante)} en total.
                  </b>
                </p>
              </div>
              <ul className="grid list-disc gap-1 pl-12">
                {r.ahorroPorMesAlto !== null && (
                  <li>
                    Guarde unos <b>{soles(r.ahorroPorMesAlto)}</b> en cada mes de temporada alta para cubrir esos meses.
                    {!r.alcanzaConAhorro && " Aun así no alcanzaría: considere pedir menos o a más plazo."}
                  </li>
                )}
                <li>
                  Al pedir un crédito, pregunte si puede tener <b>periodo de gracia o cuotas menores</b> en {lista(r.mesesDeficit)}.
                </li>
                {primerAlto && (
                  <li>
                    Programe la fecha de pago para pocos días después de cuando cobra; si puede, que la primera cuota caiga en {MESES_LARGO[primerAlto - 1]}.
                  </li>
                )}
                <li>Si un mes no puede pagar, hable con su entidad <b>antes</b> de la fecha. Vea los pasos en <Link href="/mype/financiamiento" className="font-semibold text-andino underline">Cuánto puedo pedir</Link>.</li>
              </ul>
            </>
          )}
          <p className="text-xs text-tinta-suave">Cálculo orientativo con los datos que usted declaró. Se hace en su equipo y no se envía a nadie.</p>
        </CardContent>
      </Card>
    </div>
  );
}
