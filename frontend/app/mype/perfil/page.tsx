"use client";
import { ALERTAS, RIESGOS, RIESGOS_SENSIBLES, type Formalizacion, type Riesgo } from "@ayni/financial-engine";
import { useMemo } from "react";
import { CampoNumero } from "@/components/mype/CampoNumero";
import { CincoDatos } from "@/components/mype/CincoDatos";
import { CopiaDatos } from "@/components/mype/CopiaDatos";
import Link from "next/link";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form";
import { FORMALIZACION_LABEL, RIESGO_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useMype, type MypeStore } from "@/store/mype";

type Booleano = "registraVentas" | "registraGastos" | "separaFinanzas" | "tieneSeguro" | "tienePlanContinuidad";
const PREGUNTAS: Array<[Booleano, string]> = [
  ["registraVentas", "¿Anota sus ventas cada día?"],
  ["registraGastos", "¿Anota sus gastos?"],
  ["separaFinanzas", "¿Separa el dinero del negocio del familiar?"],
  ["tieneSeguro", "¿Tiene algún seguro para el negocio?"],
  ["tienePlanContinuidad", "¿Tiene un plan por si debe cerrar unos días?"],
];
const OBJETIVOS = [
  ["capital_trabajo", "Comprar insumos o mercadería"],
  ["activo", "Comprar equipos o maquinaria"],
  ["reserva", "Tener una reserva de emergencia"],
  ["ordenar_deuda", "Ordenar mis deudas"],
  ["vender_mas", "Vender más"],
  ["formalizar", "Formalizar mi negocio"],
] as const;

function SiNo({ valor, onChange }: { valor: boolean | null | undefined; onChange: (v: boolean | null) => void }) {
  const opciones: Array<[boolean | null, string]> = [
    [true, "Sí"],
    [false, "No"],
    [null, "No sé"],
  ];
  return (
    <div className="inline-flex rounded-lg border border-linea bg-white p-0.5 text-sm" role="group">
      {opciones.map(([v, l]) => (
        <button
          key={l}
          type="button"
          aria-pressed={(valor ?? null) === v}
          onClick={() => onChange(v)}
          className={cn("min-h-9 rounded-md px-3 font-medium", (valor ?? null) === v ? "bg-andino text-white" : "text-tinta-suave")}
        >
          {l}
        </button>
      ))}
    </div>
  );
}

export default function PerfilPage() {
  const perfil = useMype((s) => s.perfil);
  const setPerfil = useMype((s) => s.setPerfil);
  const e = useMype((s) => s.entrada);
  const setEntrada = useMype((s) => s.setEntrada);
  const riesgo = useMype((s) => s.riesgo);
  const setRiesgo = useMype((s) => s.setRiesgo);
  const sensibles = useMype((s) => s.riesgosSensibles);
  const setSensibles = useMype((s) => s.setRiesgosSensibles);
  const incluir = useMype((s) => s.incluirSensiblesEnPdf);
  const setIncluir = useMype((s) => s.setIncluirSensibles);

  const provincias = useMemo(() => [...new Set(ALERTAS.map((a) => a.provincia))].sort((a, b) => a.localeCompare(b)), []);
  const provincia = ALERTAS.find((a) => a.ubigeo === perfil.ubigeo)?.provincia ?? provincias[0]!;
  const distritos = ALERTAS.filter((a) => a.provincia === provincia).sort((a, b) => a.distrito.localeCompare(b.distrito));
  const rucValido = perfil.ruc === "" || /^(10|15|17|20)\d{9}$/.test(perfil.ruc);

  return (
    <>
      <PageHeader escena="telar"
        vista="perfil"
        titulo="Mis datos"
        descripcion="Solo 5 preguntas. Si no sabe, toque «No sé» y le ayudamos."
      />
      <div className="grid gap-5 lg:grid-cols-2">
        <Card className="lg:col-span-2 border-andino" data-guia="datos">
          <CardHeader>
            <CardTitle>Sus 5 datos</CardTitle>
          </CardHeader>
          <CardContent>
            <CincoDatos />
          </CardContent>
        </Card>

        <details className="group lg:col-span-2">
          <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between rounded-2xl border border-linea bg-white px-5 text-lg font-semibold shadow-panel">
            Más datos (opcional)
            <span className="text-andino transition group-open:rotate-180">▾</span>
          </summary>
          <div className="mt-4 grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Su negocio (opcional)</CardTitle>
            <CardDescription>Nombre, lugar, RUC, garante y socios. Nunca salen de su equipo.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1 sm:col-span-2">
              <Label htmlFor="nombre">Nombre comercial (opcional)</Label>
              <Input id="nombre" value={perfil.nombreComercial} maxLength={80} onChange={(ev) => setPerfil({ nombreComercial: ev.target.value })} />
            </div>
            <div className="grid gap-1">
              <Label>Departamento</Label>
              <Input value="Cusco" disabled />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="prov">Provincia</Label>
              <Select
                id="prov"
                value={provincia}
                onChange={(ev) => setPerfil({ ubigeo: ALERTAS.filter((a) => a.provincia === ev.target.value).sort((a, b) => a.distrito.localeCompare(b.distrito))[0]!.ubigeo })}
              >
                {provincias.map((p) => (
                  <option key={p}>{p}</option>
                ))}
              </Select>
            </div>
            <div className="grid gap-1 sm:col-span-2">
              <Label htmlFor="dist">Distrito</Label>
              <Select id="dist" value={perfil.ubigeo} onChange={(ev) => setPerfil({ ubigeo: ev.target.value })}>
                {distritos.map((d) => (
                  <option key={d.ubigeo} value={d.ubigeo}>
                    {d.distrito}
                  </option>
                ))}
              </Select>
            </div>
            <CampoNumero label="Años de funcionamiento" valor={perfil.antiguedadAnios} onChange={(v) => setPerfil({ antiguedadAnios: v })} />
            <CampoNumero label="Trabajadores (incluido usted)" valor={perfil.trabajadores} onChange={(v) => setPerfil({ trabajadores: v })} />
            <div className="grid gap-1">
              <Label htmlFor="form">Formalización</Label>
              <Select id="form" value={e.formalizacion ?? ""} onChange={(ev) => setEntrada({ formalizacion: (ev.target.value || null) as Formalizacion | null })}>
                <option value="">No sé / prefiero no decir</option>
                {Object.entries(FORMALIZACION_LABEL).map(([k, v]) => (
                  <option key={k} value={k}>
                    {v}
                  </option>
                ))}
              </Select>
            </div>
            <div className="grid gap-1">
              <Label htmlFor="ruc">RUC (opcional, solo local)</Label>
              <Input
                id="ruc"
                inputMode="numeric"
                maxLength={11}
                value={perfil.ruc}
                onChange={(ev) => setPerfil({ ruc: ev.target.value.replace(/\D/g, "") })}
                aria-invalid={!rucValido}
                className={cn(!rucValido && "border-semaforo-rojo")}
              />
              {!rucValido && <p className="text-xs text-semaforo-rojo">El RUC tiene 11 dígitos y empieza en 10, 15, 17 o 20.</p>}
            </div>
            <div className="grid gap-1">
              <Label>¿Tiene garante o aval?</Label>
              <SiNo valor={perfil.garante} onChange={(v) => setPerfil({ garante: v })} />
            </div>
            <CampoNumero label="Socios (además de usted)" valor={perfil.socios ?? null} onChange={(v) => setPerfil({ socios: v })} />
            <div className="grid gap-1 sm:col-span-2">
              <Label>Temporada alta (cuándo vende más)</Label>
              <p className="text-[15px]">
                {perfil.temporadaAlta || "Sin marcar"} ·{" "}
                <Link href="/mype/calendario" className="font-semibold text-andino underline">
                  Marcar mis meses
                </Link>
              </p>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Lo que tiene y lo que debe (opcional)</CardTitle>
            <CardDescription>Ayuda al analista a ver su patrimonio.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            {(
              [
                ["inventario", "Inventario (valor)"],
                ["cuentasPorCobrar", "Le deben (por cobrar)"],
                ["cuentasPorPagar", "Debe a proveedores (por pagar)"],
                ["deudaTotal", "Deuda total con entidades"],
                ["fondoEmergencia", "Fondo de emergencia"],
              ] as const
            ).map(([k, l]) => (
              <CampoNumero key={k} label={l} prefijo="S/" valor={e[k] ?? null} onChange={(v) => setEntrada({ [k]: v } as Partial<MypeStore["entrada"]>)} />
            ))}
            <CampoNumero label="TEA de su último crédito" sufijo="%" porcentaje valor={e.tea ?? null} onChange={(v) => setEntrada({ tea: v })} />
            <label className="inline-flex items-center gap-2 text-sm sm:col-span-2">
              <input
                type="checkbox"
                className="h-4 w-4 accent-andino"
                checked={!!e.fondoEmergenciaSeparado}
                onChange={(ev) => setEntrada({ fondoEmergenciaSeparado: ev.target.checked })}
              />
              Mi fondo de emergencia está APARTE de la caja que declaré (si no, no se suma dos veces).
            </label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Cómo maneja su negocio</CardTitle>
            <CardDescription>«No sé» no penaliza el diagnóstico.</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3">
            {PREGUNTAS.map(([k, l]) => (
              <div key={k} className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-sm">{l}</span>
                <SiNo valor={e[k]} onChange={(v) => setEntrada({ [k]: v } as Partial<MypeStore["entrada"]>)} />
              </div>
            ))}
            <div className="mt-2">
              <div className="mb-1 text-sm font-medium text-tinta-suave">Objetivos</div>
              <div className="flex flex-wrap gap-2">
                {OBJETIVOS.map(([k, l]) => {
                  const on = perfil.objetivos.includes(k);
                  return (
                    <button
                      key={k}
                      type="button"
                      aria-pressed={on}
                      onClick={() => setPerfil({ objetivos: on ? perfil.objetivos.filter((x) => x !== k) : [...perfil.objetivos, k] })}
                      className={cn("min-h-9 rounded-full border px-3 text-sm", on ? "border-andino bg-andino-light font-semibold text-andino-dark" : "border-linea")}
                    >
                      {l}
                    </button>
                  );
                })}
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Qué le preocupa</CardTitle>
            <CardDescription>También puede elegirlo en «¿Y si pasa algo?».</CardDescription>
          </CardHeader>
          <CardContent className="grid gap-4 md:grid-cols-2">
            <div className="grid gap-1">
              <Label htmlFor="riesgo">Riesgo a evaluar</Label>
              <Select id="riesgo" value={riesgo} onChange={(ev) => setRiesgo(ev.target.value as Riesgo)}>
                {RIESGOS.map((r) => (
                  <option key={r} value={r}>
                    {RIESGO_LABEL[r]}
                  </option>
                ))}
              </Select>
            </div>
            <div className="rounded-xl border border-dashed border-linea bg-arena p-3 text-sm">
              <div className="font-semibold">Temas delicados (opcional)</div>
              <p className="text-xs text-tinta-suave">Solo marque si desea recibir orientación. No pedimos ni guardamos detalles.</p>
              <div className="mt-2 flex flex-wrap gap-3">
                {RIESGOS_SENSIBLES.map((r) => (
                  <label key={r} className="inline-flex items-center gap-1.5">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-andino"
                      checked={sensibles.includes(r)}
                      onChange={(ev) => setSensibles(ev.target.checked ? [...sensibles, r] : sensibles.filter((x) => x !== r))}
                    />
                    {RIESGO_LABEL[r]}
                  </label>
                ))}
              </div>
              <label className="mt-2 inline-flex items-center gap-1.5 text-xs">
                <input type="checkbox" className="h-4 w-4 accent-andino" checked={incluir} onChange={(ev) => setIncluir(ev.target.checked)} />
                Autorizo incluirlos en mi pasaporte PDF (por defecto se excluyen).
              </label>
            </div>
          </CardContent>
        </Card>
        <CopiaDatos />
          </div>
        </details>
      </div>
    </>
  );
}
