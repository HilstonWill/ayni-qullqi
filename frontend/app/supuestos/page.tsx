"use client";
import { ExternalLink, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/toast";
import { supuestosSchema } from "@/lib/engine/schema";
import { ESCENARIOS, SECTORES, type Supuestos } from "@/lib/engine/types";
import { useSupuestos } from "@/lib/hooks";
import { ESCENARIO_LABEL, SECTOR_LABEL } from "@/lib/labels";
import { useAyni } from "@/store/useAyni";
import { useDatos } from "@/store/useDatos";

function Num({
  valor,
  onChange,
  pct = false,
  paso,
  ancho = "w-24",
}: {
  valor: number;
  onChange: (v: number) => void;
  pct?: boolean;
  paso?: number;
  ancho?: string;
}) {
  const mostrado = pct ? Math.round(valor * 1000) / 10 : valor;
  return (
    <span className="inline-flex items-center gap-1">
      <input
        type="number"
        step={paso ?? (pct ? 1 : 100)}
        value={mostrado}
        onChange={(e) => {
          const n = Number(e.target.value);
          if (Number.isFinite(n)) onChange(pct ? n / 100 : n);
        }}
        className={`${ancho} h-9 rounded-md border border-linea bg-white px-2 text-right tabular-nums focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-andino`}
      />
      {pct && <span className="text-tinta-tenue">%</span>}
    </span>
  );
}

export default function SupuestosPage() {
  const s = useSupuestos();
  const propios = useAyni((x) => x.supuestos);
  const setSupuestos = useAyni((x) => x.setSupuestos);
  const fuentes = useDatos((x) => x.fuentes);

  const actualizar = (cambio: (d: Supuestos) => void) => {
    const borrador: Supuestos = structuredClone(s);
    cambio(borrador);
    const r = supuestosSchema.safeParse(borrador);
    if (r.success) setSupuestos(borrador);
    else toast("Valor fuera de rango", r.error.issues[0]?.message, "info");
  };

  const filas: Array<[string, keyof Supuestos, boolean, string]> = [
    ["Tasa efectiva anual (TEA)", "tea", true, "DEMO; usar la TEA del producto de emergencia de la Caja"],
    ["Factor de seguridad sobre el flujo libre", "factorSeguridad", true, "Parte del flujo libre que se puede comprometer en la cuota"],
    ["Plazo por defecto (meses)", "plazoMeses", false, "Crédito verde"],
    ["Plazo del crédito puente en ámbar (meses)", "plazoMesesAmbar", false, "Crédito menor a mayor plazo"],
    ["Tope máximo (S/)", "topeMaximo", false, "Tope absoluto del crédito de emergencia"],
    ["Tope como % del último crédito", "topePctUltimoCredito", true, "Sección 7.3"],
    ["Tope sin historial crediticio (S/)", "topeSinHistorial", false, "Decisión de la demo (ver DECISIONES.md)"],
    ["Monto mínimo que vale la pena ofrecer (S/)", "montoMinimo", false, "Decisión de la demo"],
    ["Meses de caja para semáforo ámbar", "mesesAlertaCaja", false, "Escenario ámbar si la caja aguanta al menos estos meses"],
    ["Mora evitada (% del último crédito)", "moraEvitadaPct", true, "Supuesto; referencia BCRP El Niño 1997-98"],
    ["Cobertura de garantía DU 015-2026 · agro", "garantiaPctAgro", true, "Hasta 95 % en agro (verificar texto vigente)"],
    ["Cobertura de garantía · otros sectores", "garantiaPctOtros", true, "Supuesto: verificar en el DU"],
  ];

  return (
    <main className="mx-auto max-w-7xl space-y-6 px-3 py-6 sm:px-6 sm:py-8">
      <PageHeader
        vista="supuestos"
        contexto="Transparencia del motor"
        titulo="Supuestos y fuentes"
        descripcion="Todos los valores son supuestos de demostración: se ajustan con los datos de la MYPE y de la Caja (lo valida el contador). Cada cambio recalcula todas las vistas al instante."
        acciones={
          <span data-guia="restablecer">
            <Button variant="outline" disabled={!propios} onClick={() => (setSupuestos(null), toast("Supuestos restablecidos"))}>
              <RotateCcw /> Restablecer
            </Button>
          </span>
        }
      />

      <section data-guia="caidas" className="rounded-2xl border border-linea bg-white p-5 shadow-panel">
        <h2 className="mb-1 font-display text-xl font-bold">Caída de ventas por sector y escenario</h2>
        <p className="mb-3 text-sm text-tinta-tenue">Supuesto, ajustar con datos de la MYPE.</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] text-sm">
            <thead className="bg-andino-wash text-left text-xs text-tinta-suave">
              <tr>
                <th className="p-2">Sector</th>
                {ESCENARIOS.map((e) => (
                  <th key={e} className="p-2 text-right">
                    {ESCENARIO_LABEL[e]}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {SECTORES.map((sec) => (
                <tr key={sec} className="border-t border-linea">
                  <td className="p-2 font-medium">{SECTOR_LABEL[sec]}</td>
                  {ESCENARIOS.map((e) => (
                    <td key={e} className="p-2 text-right">
                      <Num pct valor={s.caidas[sec][e]} onChange={(v) => actualizar((d) => void (d.caidas[sec][e] = v))} />
                    </td>
                  ))}
                </tr>
              ))}
              <tr className="border-t-2 border-linea bg-andino-wash">
                <td className="p-2 font-medium">Alza de costos variables (forraje, agua)</td>
                {ESCENARIOS.map((e) => (
                  <td key={e} className="p-2 text-right">
                    <Num pct valor={s.alzaCostos[e]} onChange={(v) => actualizar((d) => void (d.alzaCostos[e] = v))} />
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        <div data-guia="credito" className="rounded-2xl border border-linea bg-white p-5 shadow-panel">
          <h2 className="mb-3 font-display text-xl font-bold">Crédito y semáforo</h2>
          <dl className="divide-y divide-linea text-sm">
            {filas.map(([label, k, pct, nota]) => (
              <div key={k} className="flex items-center justify-between gap-3 py-2">
                <dt>
                  <div className="font-medium">{label}</div>
                  <div className="text-xs text-tinta-tenue">{nota}</div>
                </dt>
                <dd>
                  <Num pct={pct} paso={pct ? 1 : k.startsWith("plazo") || k === "mesesAlertaCaja" ? 1 : 100} valor={s[k] as number} onChange={(v) => actualizar((d) => void ((d[k] as number) = v))} />
                </dd>
              </div>
            ))}
            <div className="flex items-center justify-between gap-3 py-2">
              <dt>
                <div className="font-medium">Meses de gracia según la alerta del distrito</div>
                <div className="text-xs text-tinta-tenue">Los intereses se capitalizan durante la gracia</div>
              </dt>
              <dd className="flex gap-2">
                {(["verde", "ambar", "rojo"] as const).map((n) => (
                  <label key={n} className="flex flex-col items-center text-xs capitalize text-tinta-tenue">
                    {n === "ambar" ? "ámbar" : n}
                    <Num ancho="w-14" paso={1} valor={s.graciaPorNivel[n]} onChange={(v) => actualizar((d) => void (d.graciaPorNivel[n] = Math.round(v)))} />
                  </label>
                ))}
              </dd>
            </div>
          </dl>
        </div>

        <div data-guia="fuentes" className="rounded-2xl border border-linea bg-white p-5 shadow-panel">
          <h2 className="mb-3 font-display text-xl font-bold">Fuentes</h2>
          <ul className="space-y-3 text-sm">
            {fuentes.map((f) => (
              <li key={f.id} className="rounded-lg border border-linea p-3">
                <a href={f.url} target="_blank" rel="noreferrer" className="flex items-start gap-1 font-semibold text-andino-dark hover:underline">
                  {f.nombre}
                  <ExternalLink className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                </a>
                <div className="text-tinta-suave">{f.uso}</div>
                <div className="text-xs text-tinta-tenue">Fecha: {f.fecha}</div>
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-lg bg-arena p-3 text-xs text-tinta-suave">
            <b>Fórmulas (sección 7.2):</b> ventas = ventas normales × (1 − caída) · cv = cv × (1 + alza) · margen = ventas × (1 − cv) − fijos · flujo
            = margen − cuota actual · meses = caja ÷ |flujo| si flujo &lt; 0 · cuota máx = máx(0, flujo × factor) · i = (1 + TEA)^(1/12) − 1 · cuota
            = P·i / (1 − (1 + i)^−n).
          </div>
        </div>
      </section>
    </main>
  );
}
