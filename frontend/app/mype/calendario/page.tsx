"use client";
import { soles } from "@ayni/financial-engine";
import { CalendarCheck, CalendarX, Megaphone, PackageCheck, ShieldCheck } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { CampoNumero } from "@/components/mype/CampoNumero";
import { Escuchar } from "@/components/mype/Escuchar";
import { PageHeader } from "@/components/PageHeader";
import { Reproductor } from "@/components/Reproductor";
import { compararPlanes, entradaPlanes, GOLPE_EL_NINO, MESES, MESES_LARGO, textoMesesAlta } from "@/lib/calendario";
import { useEvaluacionMype } from "@/lib/hooks";
import { cn } from "@/lib/utils";
import { useMype } from "@/store/mype";

export default function CalendarioPage() {
  const ev = useEvaluacionMype();
  const perfil = useMype((s) => s.perfil);
  const e = useMype((s) => s.entrada);
  const riesgo = useMype((s) => s.riesgo);
  const setPerfil = useMype((s) => s.setPerfil);
  const [conNino, setConNino] = useState(riesgo === "el_nino");

  const mesesAlta = perfil.mesesAlta ?? [];
  const alternar = (m: number) => {
    const nuevos = mesesAlta.includes(m) ? mesesAlta.filter((x) => x !== m) : [...mesesAlta, m].sort((a, b) => a - b);
    setPerfil({ mesesAlta: nuevos, temporadaAlta: textoMesesAlta(nuevos) });
  };

  const sugerido = ev.financiamiento.decision === "credito_sugerido" ? ev.financiamiento.monto : null;
  const entrada = entradaPlanes(perfil, e, conNino ? GOLPE_EL_NINO : null, sugerido);

  if (!entrada) {
    return (
      <>
        <PageHeader escena="alpaca" vista="calendario" titulo="Calendario de pagos" />
        <p className="rounded-2xl border border-linea bg-white p-6 text-lg">
          Primero responda sus <Link href="/mype/perfil" className="font-semibold text-andino underline">5 datos</Link>.
        </p>
      </>
    );
  }

  const r = compararPlanes(entrada);
  const t = r.temporada;
  const mes = (m: number | null) => (m ? MESES_LARGO[m - 1] : "");
  const voz = `Con cuota fija de ${soles(r.cuotaFija)}, ${r.fija.minimo < 0 ? `queda en rojo desde ${mes(r.fija.primerRojo)} y llega a ${soles(r.fija.minimo)}` : "le alcanza todo el año"}. ${
    t ? `Con cuota según temporada, lo más bajo es ${soles(t.minimo)}.` : ""
  }`;

  return (
    <>
      <PageHeader escena="alpaca" vista="calendario" titulo="Calendario de pagos" descripcion={`Préstamo de ${soles(entrada.monto)} a 12 meses.`} />

      <div className="grid gap-5">
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setConNino(!conNino)}
            aria-pressed={conNino}
            className={cn(
              "inline-flex min-h-11 items-center gap-2 rounded-full border-2 px-4 text-[15px] font-semibold transition",
              conNino ? "border-amber-500 bg-amber-50 text-amber-900" : "border-linea bg-white text-tinta-suave",
            )}
          >
            <span className={cn("h-4 w-4 rounded-full border-2", conNino ? "border-amber-500 bg-amber-500" : "border-tinta-tenue")} />
            Si llega El Niño (diciembre a marzo)
          </button>
          <Escuchar texto={voz} />
        </div>

        <div className="grid gap-3 sm:grid-cols-2" data-guia="plan">
          <Plan
            titulo="Cuota fija"
            detalle={`${soles(r.cuotaFija)} todos los meses`}
            minimo={r.fija.minimo}
            nota={r.fija.primerRojo ? `En rojo desde ${mes(r.fija.primerRojo)}` : "Le alcanza todo el año"}
          />
          {t ? (
            <Plan
              titulo="Cuota según temporada"
              detalle={`${soles(r.cuotaBaja)} en meses bajos${conNino ? " · S/ 0 en El Niño" : ""} · ${soles(r.cuotaAlta)} en temporada alta`}
              minimo={t.minimo}
              nota={t.minimo >= 0 ? "Le alcanza todo el año" : r.fija.minimo < 0 ? `${Math.round((1 - t.minimo / r.fija.minimo) * 100)} % menos déficit` : "Queda en rojo algunos meses"}
              mejor
            />
          ) : (
            <a href="#ajustes" className="flex items-center rounded-2xl border-2 border-dashed border-andino/40 p-5 text-lg font-semibold text-andino">
              Marque sus meses buenos para ver la cuota según temporada →
            </a>
          )}
        </div>

        {t && t.total > r.fija.total && (
          <p className="text-sm text-tinta-suave">
            Por temporada paga en total {soles(t.total)} en vez de {soles(r.fija.total)}: los meses de alivio cuestan intereses.
          </p>
        )}

        {r.pierdeSinDeuda && (
          <section className="rounded-2xl bg-andino-wash p-5">
            <h2 className="font-display text-lg font-bold">Aun sin préstamo, en El Niño el negocio pierde. Además:</h2>
            <ul className="mt-3 grid gap-2 sm:grid-cols-3">
              <Accion icono={PackageCheck} texto="Compre insumos antes de que suban" />
              <Accion icono={Megaphone} texto="Venda por redes en temporada baja" />
              <Accion icono={ShieldCheck} texto="Pregunte por garantías y Procompite" />
            </ul>
          </section>
        )}

        <div data-guia="meses-calc">
          <Reproductor entrada={entrada} titulo="Mes a mes" />
        </div>

        <details id="ajustes" className="group rounded-2xl border border-linea bg-white shadow-panel" open={mesesAlta.length === 0} data-guia="meses">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between px-5 text-lg font-semibold">
            Cambiar meses y montos
            <span className="text-andino transition group-open:rotate-180">▾</span>
          </summary>
          <div className="grid gap-5 px-5 pb-5">
            <div>
              <div className="mb-2 font-semibold">Toque sus meses buenos</div>
              <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                {MESES.map((nombre, i) => {
                  const on = mesesAlta.includes(i + 1);
                  return (
                    <button
                      key={nombre}
                      type="button"
                      aria-pressed={on}
                      onClick={() => alternar(i + 1)}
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
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <CampoNumero label="Vende en un mes bueno" prefijo="S/" valor={perfil.ventasAlta ?? null} onChange={(v) => setPerfil({ ventasAlta: v })} />
              <CampoNumero label="Vende en un mes malo" prefijo="S/" valor={perfil.ventasBaja ?? null} onChange={(v) => setPerfil({ ventasBaja: v })} />
              <CampoNumero label="Préstamo que piensa pedir" prefijo="S/" valor={perfil.montoPlan ?? entrada.monto} onChange={(v) => setPerfil({ montoPlan: v })} />
              <CampoNumero label="Cuota que puede pagar en un mes malo" prefijo="S/" valor={perfil.cuotaBaja ?? r.cuotaBaja} onChange={(v) => setPerfil({ cuotaBaja: v })} />
            </div>
          </div>
        </details>
      </div>
    </>
  );
}

function Plan({ titulo, detalle, minimo, nota, mejor }: { titulo: string; detalle: string; minimo: number; nota: string; mejor?: boolean }) {
  const bien = minimo >= 0;
  const I = bien ? CalendarCheck : CalendarX;
  return (
    <div className={cn("rounded-2xl border-2 bg-white p-5", mejor ? "border-andino" : "border-linea")}>
      <div className="flex items-center gap-2 text-sm font-bold uppercase tracking-wide text-tinta-suave">
        <span className={cn("h-2.5 w-2.5 rounded-full", mejor ? "bg-[#3B82F6]" : "bg-[#DC2626]")} />
        {titulo}
      </div>
      <div className="mt-1 text-[15px] text-tinta-suave">{detalle}</div>
      <div className="mt-3 flex items-center gap-3">
        <I className={cn("h-9 w-9 shrink-0", bien ? "text-semaforo-verde" : "text-semaforo-rojo")} />
        <div>
          <div className="text-xs font-semibold text-tinta-suave">Lo más bajo del año</div>
          <div className={cn("tabular font-display text-3xl font-bold", bien ? "text-semaforo-verde" : "text-semaforo-rojo")}>{soles(minimo)}</div>
        </div>
      </div>
      <div className="mt-2 font-semibold">{nota}</div>
    </div>
  );
}

function Accion({ icono: I, texto }: { icono: typeof Megaphone; texto: string }) {
  return (
    <li className="flex items-center gap-3 rounded-xl bg-white p-3 font-semibold">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-andino-light text-andino">
        <I className="h-5 w-5" />
      </span>
      {texto}
    </li>
  );
}
