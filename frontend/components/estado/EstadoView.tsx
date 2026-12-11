"use client";
import { pct, soles, type IndicadoresDistrito } from "@ayni/financial-engine";
import { AlertTriangle, Banknote, ClipboardCheck, HandHeart, MapPinned, TrendingDown } from "lucide-react";
import { useMemo, useState } from "react";
import { Kpi } from "@/components/Kpi";
import { DistrictMap } from "@/components/map/DistrictMap";
import { OrigenBadge } from "@/components/PeriodoSelector";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/form";
import { useIndicadoresEstado } from "@/lib/caja";
import { NIVEL_COLOR, NIVEL_LABEL, RIESGO_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";

type Capa = "alerta" | "vulnerabilidad" | "brecha" | "cobertura";
const CAPAS: Record<Capa, { titulo: string; nota: string }> = {
  alerta: { titulo: "Alerta climática (ficticia)", nota: "Nivel de alerta DEMO por distrito; no proviene de SENAMHI, ENFEN ni CENEPRED." },
  vulnerabilidad: { titulo: "Vulnerabilidad financiera", nota: "% de MYPE ficticias del distrito con flujo negativo en el escenario severo." },
  brecha: { titulo: "Brecha de caja", nota: "Suma de brechas del escenario severo de las MYPE ficticias del distrito." },
  cobertura: { titulo: "Cobertura simulada", nota: "% de MYPE ficticias del distrito con preaprobación o reprogramación simulada." },
};
// Escala secuencial de un solo tono (azul claro → azul oscuro) y gris para «sin MYPE».
const ESCALA = ["#EFF6FF", "#BFDBFE", "#60A5FA", "#2563EB", "#1E3A8A"];
const SIN_DATOS = "#CBD5E1";

function colorEscala(v: number | null, max: number) {
  if (v === null) return SIN_DATOS;
  if (max <= 0) return ESCALA[0]!;
  return ESCALA[Math.min(ESCALA.length - 1, Math.floor((v / max) * (ESCALA.length - 1) + 0.0001))]!;
}

/** `soloMapa`: muestra solo el mapa (portada y «Para aliados»). El mapa va siempre primero: es lo que más se entiende de un vistazo. */
export function EstadoView({ altoMapa = 540, compacto = false, soloMapa = false }: { altoMapa?: number; compacto?: boolean; soloMapa?: boolean }) {
  const { ind, origen } = useIndicadoresEstado();
  const [capa, setCapa] = useState<Capa>("alerta");
  const [provincia, setProvincia] = useState<string>("");
  const [sel, setSel] = useState<string | null>(null);
  const porUbigeo = useMemo(() => new Map(ind.porDistrito.map((d) => [d.ubigeo, d])), [ind]);
  const provincias = useMemo(() => [...new Set(ind.porDistrito.map((d) => d.provincia))].sort((a, b) => a.localeCompare(b)), [ind]);

  const valor = (d: IndicadoresDistrito | undefined): number | null => {
    if (!d) return null;
    if (capa === "vulnerabilidad") return d.mypes ? d.conDeficitSevero / d.mypes : null;
    if (capa === "brecha") return d.mypes ? d.brecha : null;
    if (capa === "cobertura") return d.mypes ? d.respaldadas / d.mypes : null;
    return null;
  };
  const max = Math.max(0, ...ind.porDistrito.map((d) => valor(d) ?? 0));
  const colorDe = (ub: string) => {
    const d = porUbigeo.get(ub);
    if (capa === "alerta") return d ? NIVEL_COLOR[d.nivelAlerta] : SIN_DATOS;
    return colorEscala(valor(d), capa === "brecha" ? max : 1);
  };
  const tooltipDe = (p: { ubigeo: string; distrito: string; provincia: string }) => {
    const d = porUbigeo.get(p.ubigeo);
    if (!d) return `<b>${p.distrito}</b><br/><span style="font-size:12px">Sin datos</span>`;
    return `<div style="min-width:180px"><div style="font-weight:700">${d.distrito}</div>
      <div style="font-size:12px;color:#475569">${d.provincia} · UBIGEO ${d.ubigeo}</div>
      <div style="font-size:12px;margin-top:4px">Alerta (ficticia): <b style="color:${NIVEL_COLOR[d.nivelAlerta]}">${NIVEL_LABEL[d.nivelAlerta]}</b></div>
      <div style="font-size:12px">MYPE ficticias: <b>${d.mypes}</b> · con déficit severo: <b>${d.conDeficitSevero}</b></div>
      <div style="font-size:12px">Brecha agregada: <b>${soles(d.brecha)}</b> · respaldo simulado: <b>${d.respaldadas}</b></div></div>`;
  };
  const elegido = sel ? porUbigeo.get(sel) : null;

  return (
    <div className="grid gap-5">
      <div className={cn("order-3 flex flex-wrap items-center gap-2 text-xs text-tinta-suave", soloMapa && "hidden")}>
        <OrigenBadge origen={origen} />
        <span>{ind.nota}</span>
      </div>
      <div className={cn("order-2 grid grid-cols-2 gap-3 lg:grid-cols-3 xl:grid-cols-6", soloMapa && "hidden")} data-guia="kpis">
        <Kpi label="MYPE (cartera ficticia)" valor={ind.total} icono={<ClipboardCheck />} pie={`${ind.diagnosticadas} con diagnóstico completo`} />
        <Kpi label="En distritos con alerta" valor={ind.enRiesgo} tono="rojo" icono={<AlertTriangle />} pie="Alerta ámbar o roja (ficticia)" />
        <Kpi label="Déficit en severo" valor={ind.conDeficitSevero} tono="rojo" icono={<TrendingDown />} />
        <Kpi label="Brecha agregada" tipo="soles" valor={ind.brechaAgregada} icono={<Banknote />} pie="Escenario severo" />
        <Kpi label="Respaldo simulado" valor={ind.respaldoSimulado} tono="verde" icono={<HandHeart />} pie={`Monto simulado ${soles(ind.montoPreaprobado)}`} />
        <Kpi
          label="Cobertura simulada"
          valor={(ind.cobertura ?? 0) * 100}
          sufijo=" %"
          icono={<MapPinned />}
          tono="acento"
          progreso={ind.cobertura ?? 0}
          tip={`Denominador: ${ind.coberturaDenominador}. No es protección real ni mora evitada comprobada.`}
          pie={ind.cobertura === null ? "Sin MYPE en riesgo" : pct(ind.cobertura)}
        />
      </div>
      <div className={cn("order-1 grid gap-5", !compacto && "lg:grid-cols-[1fr_320px]")}>
        <Card>
          <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
            <div>
              <CardTitle>{CAPAS[capa].titulo}</CardTitle>
              <CardDescription>{CAPAS[capa].nota}</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2" data-guia="capas">
              <Select value={capa} onChange={(e) => setCapa(e.target.value as Capa)} aria-label="Capa del mapa" className="h-10 w-auto">
                {Object.entries(CAPAS).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v.titulo}
                  </option>
                ))}
              </Select>
              <Select value={provincia} onChange={(e) => setProvincia(e.target.value)} aria-label="Provincia" className="h-10 w-auto">
                <option value="">Todas las provincias</option>
                {provincias.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </Select>
            </div>
          </CardHeader>
          <CardContent>
            <DistrictMap
              alto={altoMapa}
              colorDe={colorDe}
              tooltipDe={tooltipDe}
              seleccionado={sel}
              provinciaFoco={provincia || null}
              onSeleccionar={setSel}
              version={`${capa}-${ind.periodo}-${ind.respaldoSimulado}`}
            />
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs">
              {capa === "alerta" ? (
                (["rojo", "ambar", "verde"] as const).map((n) => (
                  <span key={n} className="inline-flex items-center gap-1.5">
                    <span className="h-3 w-3 rounded-sm" style={{ background: NIVEL_COLOR[n] }} />
                    {NIVEL_LABEL[n]} ({ind.distritosConAlerta[n]} distritos)
                  </span>
                ))
              ) : (
                <>
                  <span>Menor</span>
                  {ESCALA.map((c) => (
                    <span key={c} className="h-3 w-6 rounded-sm" style={{ background: c }} />
                  ))}
                  <span>Mayor {capa === "brecha" ? `(${soles(max)})` : "(100 %)"}</span>
                  <span className="inline-flex items-center gap-1">
                    <span className="h-3 w-3 rounded-sm" style={{ background: SIN_DATOS }} /> sin MYPE ficticias
                  </span>
                </>
              )}
              <span className="text-tinta-tenue">· Límites: GeoJSON MPL-2.0 (ver /geo/FUENTE.md)</span>
            </div>
          </CardContent>
        </Card>
        {!compacto && (
          <div className="grid content-start gap-4">
            <Card>
              <CardHeader>
                <CardTitle>{elegido ? elegido.distrito : "Ficha del distrito"}</CardTitle>
                <CardDescription>{elegido ? `${elegido.provincia} · UBIGEO ${elegido.ubigeo}` : "Haga clic en un distrito del mapa."}</CardDescription>
              </CardHeader>
              {elegido && (
                <CardContent className="grid gap-1 text-sm">
                  <div>
                    Alerta (ficticia): <b style={{ color: NIVEL_COLOR[elegido.nivelAlerta] }}>{NIVEL_LABEL[elegido.nivelAlerta]}</b>
                  </div>
                  <div>MYPE ficticias: {elegido.mypes}</div>
                  <div>Con déficit severo: {elegido.conDeficitSevero}</div>
                  <div>Brecha agregada: {soles(elegido.brecha)}</div>
                  <div>Respaldo simulado: {elegido.respaldadas}</div>
                </CardContent>
              )}
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Riesgos en la cartera</CardTitle>
                <CardDescription>Riesgo principal declarado (ficticio).</CardDescription>
              </CardHeader>
              <CardContent className="grid gap-1 text-sm">
                {Object.entries(ind.porRiesgo)
                  .sort((a, b) => (b[1] ?? 0) - (a[1] ?? 0))
                  .map(([r, n]) => (
                    <div key={r} className="flex justify-between">
                      <span>{RIESGO_LABEL[r as keyof typeof RIESGO_LABEL] ?? r}</span>
                      <b className="tabular">{n}</b>
                    </div>
                  ))}
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}
