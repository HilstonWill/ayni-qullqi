"use client";
import { ALERTAS, CARTERA, SECTORES, evaluarCliente, soles, type Nivel, type Sector } from "@ayni/financial-engine";
import { AlertTriangle, BadgeCheck, Banknote, FileDown, OctagonAlert, RefreshCcw, Users } from "lucide-react";
import { useMemo, useState } from "react";
import { Kpi } from "@/components/Kpi";
import { CajaChart, DiagnosticoPanel, FinanciamientoCard, ScenarioCards } from "@/components/mype/Resultados";
import { NivelBadge } from "@/components/Nivel";
import { OrigenBadge } from "@/components/PeriodoSelector";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Sheet } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toast";
import type { FilaCartera } from "@/lib/api/schemas";
import { useAccionCaja, useCartera } from "@/lib/caja";
import { useSupuestos } from "@/lib/hooks";
import { DECISION_LABEL, RIESGO_LABEL, SECTOR_LABEL } from "@/lib/labels";
import { descargarArchivo, fechaLarga } from "@/lib/utils";
import { MYPE_DEMO } from "@/store/mype";
import { useDemo } from "@/store/useDemo";

function DetalleCliente({ fila, onCerrar }: { fila: FilaCartera; onCerrar: () => void }) {
  const periodo = useDemo((s) => s.periodo);
  const decisiones = useDemo((s) => s.decisiones);
  const s = useSupuestos();
  const accion = useAccionCaja();
  const [ocupado, setOcupado] = useState(false);
  const cliente = CARTERA.find((c) => c.id === fila.id)!;
  // Detalle con el motor compartido (mismo cálculo que la API; ver prueba de paridad).
  const ce = useMemo(() => evaluarCliente(cliente, periodo, s, ALERTAS, decisiones), [cliente, periodo, s, decisiones]);
  const ev = ce.evaluacion;
  const decision = fila.decisionSimulada;

  const pasaporte = async () => {
    const [{ pdf }, { PasaportePdf }] = await Promise.all([import("@react-pdf/renderer"), import("@/components/report/PasaportePdf")]);
    const blob = await pdf(
      <PasaportePdf
        d={{
          codigo: `DEMO-${fila.id}`,
          fecha: fechaLarga(),
          mype: { ...MYPE_DEMO, perfil: { ...MYPE_DEMO.perfil, nombreComercial: cliente.nombre, ubigeo: cliente.ubigeo, antiguedadAnios: null, trabajadores: null }, entrada: cliente },
          ev,
          distrito: cliente.distrito,
          provincia: cliente.provincia,
          origen: "demo",
        }}
      />,
    ).toBlob();
    descargarArchivo(`pasaporte-ficticio-${fila.id}.pdf`, blob);
  };

  const ejecutar = async (tipo: "preaprobado" | "reprogramacion") => {
    setOcupado(true);
    await accion(fila, tipo);
    setOcupado(false);
  };

  return (
    <Sheet open onClose={onCerrar} title={`${fila.nombre} · ${fila.id}`} className="max-w-2xl">
      <div className="grid gap-4">
        <div className="flex flex-wrap items-center gap-2 text-sm">
          <Badge variant="demo">Cliente ficticio</Badge>
          <span>
            {fila.distrito} ({fila.provincia}) · {SECTOR_LABEL[fila.sector]} · {RIESGO_LABEL[fila.riesgoPrincipal]}
          </span>
          <NivelBadge nivel={fila.nivelAlerta} texto={`Alerta ${fila.nivelAlerta}`} />
        </div>
        <DiagnosticoPanel d={ev.diagnostico} compacto />
        {ev.escenarios && <ScenarioCards escenarios={ev.escenarios} compacto />}
        {ev.escenarios && <CajaChart escenarios={ev.escenarios} alto={200} />}
        <FinanciamientoCard f={ev.financiamiento} />
        {decision ? (
          <div className="rounded-xl bg-andino-light p-3 text-sm font-semibold text-andino-dark">
            {decision.tipo === "preaprobado" ? `Preaprobación SIMULADA de ${soles(decision.monto)}` : "Reprogramación SIMULADA registrada"} ·{" "}
            {new Date(decision.fecha).toLocaleString("es-PE", { timeZone: "America/Lima" })}
          </div>
        ) : (
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => ejecutar("preaprobado")} disabled={ocupado || !fila.preaprobable} title={fila.bloqueo ?? undefined}>
              <BadgeCheck /> Preaprobar (simulado)
            </Button>
            <Button variant="outline" onClick={() => ejecutar("reprogramacion")} disabled={ocupado || !(cliente.cuotaActual > 0)}>
              <RefreshCcw /> Reprogramación (simulada)
            </Button>
          </div>
        )}
        {!fila.preaprobable && !decision && (
          <p className="flex items-start gap-1.5 text-sm text-semaforo-rojo">
            <OctagonAlert className="mt-0.5 h-4 w-4 shrink-0" /> {fila.bloqueo}
            {ev.financiamiento.alternativa === "reprogramacion" && " Considere la reprogramación o un plan de recuperación."}
          </p>
        )}
        <Button variant="outline" onClick={() => void pasaporte().catch(() => toast("No se pudo generar el PDF", undefined, "info"))}>
          <FileDown /> Pasaporte ficticio (PDF)
        </Button>
        <p className="text-xs text-tinta-tenue">Simulación de demostración. No es una decisión crediticia real ni compromete a ninguna entidad.</p>
      </div>
    </Sheet>
  );
}

export function CajaView({ compacto = false }: { compacto?: boolean }) {
  const { filas, origen, cargando } = useCartera();
  const pendientes = useDemo((s) => s.pendientes.length);
  const [f, setF] = useState({ texto: "", distrito: "", sector: "" as Sector | "", nivel: "" as Nivel | "", decision: "" });
  const [abierto, setAbierto] = useState<string | null>(null);
  const distritos = useMemo(() => [...new Set(filas.map((x) => x.distrito))].sort((a, b) => a.localeCompare(b)), [filas]);

  const visibles = filas.filter(
    (x) =>
      (!f.texto || x.nombre.toLowerCase().includes(f.texto.toLowerCase())) &&
      (!f.distrito || x.distrito === f.distrito) &&
      (!f.sector || x.sector === f.sector) &&
      (!f.nivel || x.nivelAlerta === f.nivel) &&
      (!f.decision || x.decisionFinanciamiento === f.decision),
  );
  const preaprobados = filas.filter((x) => x.decisionSimulada?.tipo === "preaprobado");
  const reprogramados = filas.filter((x) => x.decisionSimulada?.tipo === "reprogramacion");
  const bloqueados = filas.filter((x) => !x.preaprobable).length;
  const fila = filas.find((x) => x.id === abierto) ?? null;

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center gap-2 text-xs text-tinta-suave">
        <OrigenBadge origen={origen} />
        {cargando && <span>Actualizando…</span>}
        {pendientes > 0 && <span className="text-semaforo-ambarTexto">{pendientes} acción(es) local(es) pendiente(s) de sincronizar</span>}
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4" data-guia="kpis">
        <Kpi label="Clientes ficticios" valor={filas.length} icono={<Users />} pie={`${filas.filter((x) => x.nivelAlerta === "rojo").length} en distritos con alerta roja`} />
        <Kpi label="Preaprobaciones simuladas" valor={preaprobados.length} tono="verde" icono={<BadgeCheck />} pie={`${reprogramados.length} reprogramaciones simuladas`} />
        <Kpi label="Monto preaprobado (simulado)" tipo="soles" valor={preaprobados.reduce((a, x) => a + (x.decisionSimulada?.monto ?? 0), 0)} icono={<Banknote />} />
        <Kpi label="Preaprobación bloqueada" valor={bloqueados} tono="rojo" icono={<AlertTriangle />} pie="Severo deficitario, datos insuficientes o capacidad insuficiente" />
      </div>
      {!compacto && (
        <div className="grid grid-cols-2 gap-2 md:grid-cols-5" data-guia="filtros">
          <Input placeholder="Buscar cliente" value={f.texto} onChange={(e) => setF({ ...f, texto: e.target.value })} aria-label="Buscar" />
          <Select value={f.distrito} onChange={(e) => setF({ ...f, distrito: e.target.value })} aria-label="Distrito">
            <option value="">Todos los distritos</option>
            {distritos.map((d) => (
              <option key={d}>{d}</option>
            ))}
          </Select>
          <Select value={f.sector} onChange={(e) => setF({ ...f, sector: e.target.value as Sector | "" })} aria-label="Sector">
            <option value="">Todos los sectores</option>
            {SECTORES.map((s) => (
              <option key={s} value={s}>
                {SECTOR_LABEL[s]}
              </option>
            ))}
          </Select>
          <Select value={f.nivel} onChange={(e) => setF({ ...f, nivel: e.target.value as Nivel | "" })} aria-label="Nivel de alerta">
            <option value="">Todas las alertas</option>
            <option value="rojo">Alerta roja</option>
            <option value="ambar">Alerta ámbar</option>
            <option value="verde">Sin alerta</option>
          </Select>
          <Select value={f.decision} onChange={(e) => setF({ ...f, decision: e.target.value })} aria-label="Resultado">
            <option value="">Todos los resultados</option>
            {Object.entries(DECISION_LABEL).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </Select>
        </div>
      )}
      <div className="overflow-x-auto rounded-2xl border border-linea bg-white shadow-panel" data-guia="tabla">
        <table className="w-full text-sm">
          <thead className="bg-arena text-left text-xs text-tinta-suave">
            <tr>
              <th className="px-3 py-2">Cliente (ficticio)</th>
              <th className="hidden md:table-cell">Distrito</th>
              <th className="hidden lg:table-cell">Sector</th>
              <th>Alerta</th>
              <th className="hidden sm:table-cell">Resultado</th>
              <th className="text-right">Monto</th>
              <th className="px-3 text-right">Estado</th>
            </tr>
          </thead>
          <tbody>
            {(compacto ? visibles.slice(0, 8) : visibles).map((x) => (
              <tr key={x.id} onClick={() => setAbierto(x.id)} className="cursor-pointer border-t border-linea hover:bg-andino-wash">
                <td className="px-3 py-2 font-medium">
                  {x.nombre}
                  <span className="block text-xs text-tinta-tenue md:hidden">{x.distrito}</span>
                </td>
                <td className="hidden md:table-cell">{x.distrito}</td>
                <td className="hidden lg:table-cell">{SECTOR_LABEL[x.sector]}</td>
                <td>
                  <NivelBadge nivel={x.nivelAlerta} />
                </td>
                <td className="hidden text-xs sm:table-cell">{DECISION_LABEL[x.decisionFinanciamiento]}</td>
                <td className="tabular text-right">{x.monto === null ? "—" : soles(x.monto)}</td>
                <td className="px-3 text-right">
                  {x.decisionSimulada ? (
                    <Badge variant="verde">{x.decisionSimulada.tipo === "preaprobado" ? "Preaprobado (sim.)" : "Reprogramado (sim.)"}</Badge>
                  ) : x.preaprobable ? (
                    <Badge variant="outline">Disponible</Badge>
                  ) : (
                    <Badge variant="rojo">Bloqueado</Badge>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!visibles.length && <p className="p-4 text-sm text-tinta-suave">Ningún cliente cumple los filtros.</p>}
      </div>
      {fila && <DetalleCliente fila={fila} onCerrar={() => setAbierto(null)} />}
    </div>
  );
}

