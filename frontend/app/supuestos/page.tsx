"use client";
import { ESCENARIOS, FUENTES, METHODOLOGY_VERSION, SECTORES, SUPUESTOS_BASE, supuestosSchema, type Supuestos } from "@ayni/financial-engine";
import { ExternalLink, RotateCcw } from "lucide-react";
import { PageHeader } from "@/components/PageHeader";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "@/components/ui/toast";
import { useSupuestos } from "@/lib/hooks";
import { ESCENARIO_LABEL, RIESGO_LABEL, SECTOR_LABEL } from "@/lib/labels";
import { useSupuestosEditados } from "@/store/useSupuestos";

function Num({ valor, onChange, pct = false, paso, ancho = "w-20" }: { valor: number; onChange: (v: number) => void; pct?: boolean; paso?: number; ancho?: string }) {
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
  const editados = useSupuestosEditados((x) => x.editados);
  const set = useSupuestosEditados((x) => x.set);

  const actualizar = (cambio: (d: Supuestos) => void) => {
    const borrador: Supuestos = structuredClone(s);
    cambio(borrador);
    const r = supuestosSchema.safeParse(borrador);
    if (r.success) set(borrador);
    else toast("Valor fuera de rango", r.error.issues[0]?.message, "info");
  };

  const generales: Array<[string, keyof Supuestos, boolean, string, number?]> = [
    ["TEA referencial", "tea", true, "Solo para simular; no es la tasa de ninguna entidad. No es TCEA."],
    ["Factor de seguridad", "factorSeguridad", true, "Parte del flujo severo que se puede comprometer en una cuota nueva."],
    ["Plazo por defecto (meses)", "plazoMeses", false, "Plazo inicial del crédito simulado.", 1],
    ["Tope máximo (S/)", "topeMaximo", false, "Tope demo absoluto."],
    ["% del último crédito", "topePctUltimoCredito", true, "Tope demo relativo."],
    ["Monto mínimo (S/)", "montoMinimo", false, "Debajo de este monto se recomienda fortalecer."],
    ["Reserva mínima (meses)", "umbralReservaMeses", false, "Diagnóstico: meses de gastos inevitables cubiertos por la caja.", 0.5],
    ["Cobertura mínima de deuda", "umbralCobertura", false, "Diagnóstico: margen / cuota.", 0.1],
    ["Horizonte de proyección (meses)", "horizonteMeses", false, "Meses que se proyecta la caja.", 1],
  ];

  return (
    <main className="mx-auto max-w-7xl px-3 py-6 sm:px-6 sm:py-8">
      <PageHeader escena="andes"
        vista="supuestos"
        titulo="Supuestos y metodología"
        descripcion={`Parámetros editables solo durante esta sesión del navegador. Son supuestos de demostración, no pronósticos ni criterios bancarios oficiales. Metodología v${METHODOLOGY_VERSION}.`}
        acciones={
          <Button variant="outline" disabled={!editados} onClick={() => set(null)}>
            <RotateCcw /> Restaurar valores por defecto
          </Button>
        }
      />
      {editados && <p className="mb-4 rounded-lg bg-oro-light p-3 text-sm text-semaforo-ambarTexto">Supuestos editados: Caja y Estado se calculan en modo local mientras tanto.</p>}
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Caída de ventas por sector (El Niño / sequía)</CardTitle>
            <CardDescription>Base del proyecto previo para 4 sectores; el resto son presets rotulados como supuestos.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="text-xs text-tinta-suave">
                <tr>
                  <th className="text-left">Sector</th>
                  {ESCENARIOS.filter((e) => e !== "normal").map((e) => (
                    <th key={e} className="text-right">
                      {ESCENARIO_LABEL[e]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {SECTORES.map((sec) => (
                  <tr key={sec} className="border-t border-linea">
                    <td className="py-1">{SECTOR_LABEL[sec]}</td>
                    {(["moderado", "severo"] as const).map((e) => (
                      <td key={e} className="text-right">
                        <Num pct valor={s.caidasSequia[sec][e]} onChange={(v) => actualizar((d) => (d.caidasSequia[sec][e] = v))} />
                      </td>
                    ))}
                  </tr>
                ))}
                <tr className="border-t-2 border-linea font-semibold">
                  <td className="py-1">Alza de costos variables</td>
                  {(["moderado", "severo"] as const).map((e) => (
                    <td key={e} className="text-right">
                      <Num pct valor={s.alzaCostosSequia[e]} onChange={(v) => actualizar((d) => (d.alzaCostosSequia[e] = v))} />
                    </td>
                  ))}
                </tr>
                <tr className="border-t border-linea">
                  <td className="py-1">Duración (meses)</td>
                  {(["moderado", "severo"] as const).map((e) => (
                    <td key={e} className="text-right">
                      <Num paso={1} valor={s.duracionSequia[e]} onChange={(v) => actualizar((d) => (d.duracionSequia[e] = Math.round(v)))} />
                    </td>
                  ))}
                </tr>
              </tbody>
            </table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Parámetros generales</CardTitle>
            <CardDescription>Gracia demo por alerta: verde {s.graciaPorNivel.verde}, ámbar {s.graciaPorNivel.ambar}, roja {s.graciaPorNivel.rojo} meses.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2">
            {generales.map(([l, k, pct, ayuda, paso]) => (
              <div key={k} className="flex items-center justify-between gap-3 border-b border-linea pb-2">
                <div>
                  <div className="text-sm font-medium">{l}</div>
                  <div className="text-xs text-tinta-tenue">{ayuda}</div>
                </div>
                <Num pct={pct} paso={paso} ancho="w-24" valor={s[k] as number} onChange={(v) => actualizar((d) => ((d[k] as number) = v))} />
              </div>
            ))}
          </CardContent>
        </Card>
        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Presets de otros riesgos</CardTitle>
            <CardDescription>Supuestos de demostración para mostrar escalabilidad; no son estimaciones oficiales. Se pueden ajustar en «Riesgos» de la MYPE.</CardDescription>
          </CardHeader>
          <CardContent className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead className="text-tinta-suave">
                <tr>
                  <th className="text-left">Riesgo</th>
                  <th>Moderado: caída / alza / días / meses</th>
                  <th>Severo: caída / alza / días / meses</th>
                </tr>
              </thead>
              <tbody>
                {Object.entries(s.presetsRiesgo).map(([r, p]) => (
                  <tr key={r} className="border-t border-linea text-center">
                    <td className="py-1 text-left">{RIESGO_LABEL[r as keyof typeof RIESGO_LABEL]}</td>
                    {(["moderado", "severo"] as const).map((e) => (
                      <td key={e} className="tabular">
                        {Math.round(p![e].caidaVentas * 100)} % / {Math.round(p![e].alzaCostos * 100)} % / {p![e].diasInterrupcion} / {p![e].duracionMeses}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Metodología</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-1.5 text-sm">
            <p>factorOperación = max(0, (30 − días)/30); ventas = base × (1 − caída) × factor.</p>
            <p>CV = ventas × cv% × (1 + alza) (sin tope al 100 %); margen = ventas − CV − fijos; flujo = margen − cuota actual.</p>
            <p>Caja mes a mes = inicial + flujo − pérdida única. Brecha = max(0, −saldo mínimo), incluido el saldo tras la pérdida inicial.</p>
            <p>Crédito: i = (1 + TEA)^(1/12) − 1; gracia total Pef = P × (1+i)^g; cuota = Pef × i / (1 − (1+i)^−n).</p>
            <p>Si el flujo severo es negativo no se recomienda ni preaprueba crédito, aunque el moderado sea positivo.</p>
            <p className="text-tinta-tenue">Detalle completo y decisiones: README.md y DECISIONES.md del repositorio.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Fuentes</CardTitle>
            <CardDescription>Ninguna cifra oficial se afirma como verificada en esta demo.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-2 text-sm">
            {FUENTES.map((f) => (
              <div key={f.id} className="border-b border-linea pb-2">
                <div className="flex flex-wrap items-center gap-2">
                  <a href={f.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 font-semibold text-andino underline">
                    {f.nombre} <ExternalLink className="h-3 w-3" />
                  </a>
                  <Badge variant={f.estadoVerificacion === "verificado" ? "verde" : "outline"}>
                    {f.estadoVerificacion === "verificado" ? `Verificado ${f.fechaVerificacion}` : "Pendiente de verificación"}
                  </Badge>
                </div>
                <p className="text-xs text-tinta-suave">{f.uso}</p>
              </div>
            ))}
            <p className="text-xs text-tinta-tenue">
              Valores por defecto: TEA {Math.round(SUPUESTOS_BASE.tea * 100)} % y factor de seguridad {SUPUESTOS_BASE.factorSeguridad}.
            </p>
          </CardContent>
        </Card>
      </div>
    </main>
  );
}
