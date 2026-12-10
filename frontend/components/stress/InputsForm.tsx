"use client";
import { useEffect, useMemo, useState } from "react";
import { InfoTip } from "@/components/ui/info-tip";
import { Input, Label, Select } from "@/components/ui/form";
import { entradaMypeSchema } from "@/lib/engine/schema";
import { SECTORES, type EntradaMype, type Sector } from "@/lib/engine/types";
import { SECTOR_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useAyni } from "@/store/useAyni";
import { useDatos } from "@/store/useDatos";

type CampoNum = "ventasMensuales" | "costosVariablesPct" | "costosFijosMensuales" | "cuotaActual" | "cajaDisponible" | "ultimoCreditoMonto";

const CAMPOS: Array<{ k: CampoNum; label: string; ayuda: string; sufijo?: string; prefijo?: string; extra?: boolean; max: number; paso: number }> = [
  { k: "ventasMensuales", label: "1. Ventas en un mes normal", ayuda: "Promedio de lo que vende al mes cuando no hay sequía.", prefijo: "S/", max: 30000, paso: 100 },
  { k: "costosVariablesPct", label: "2. Costos que suben con la venta", ayuda: "Insumos, forraje, materia prima: qué parte de cada S/ 100 vendido se gasta.", sufijo: "%", max: 95, paso: 1 },
  { k: "costosFijosMensuales", label: "3. Gastos fijos del mes", ayuda: "Alquiler, sueldos, luz, transporte: lo que paga venda o no venda.", prefijo: "S/", max: 15000, paso: 50 },
  { k: "cuotaActual", label: "4. Cuota que ya paga", ayuda: "Cuota mensual de sus créditos actuales (0 si no tiene).", prefijo: "S/", max: 5000, paso: 10 },
  { k: "cajaDisponible", label: "5. Ahorros y efectivo", ayuda: "Dinero que tiene disponible hoy para emergencias.", prefijo: "S/", max: 50000, paso: 100 },
  { k: "ultimoCreditoMonto", label: "Último crédito recibido", ayuda: "Sirve para calcular el tope del crédito nuevo (50 % del último, máximo S/ 10,000).", prefijo: "S/", extra: true, max: 30000, paso: 500 },
];

function aTexto(e: EntradaMype, k: CampoNum): string {
  const v = e[k] ?? 0;
  return k === "costosVariablesPct" ? String(Math.round(v * 1000) / 10) : String(v);
}

export function InputsForm({ compacto = false, conDistrito = true }: { compacto?: boolean; conDistrito?: boolean }) {
  const entrada = useAyni((s) => s.entrada);
  const setEntrada = useAyni((s) => s.setEntrada);
  const ubigeo = useAyni((s) => s.ubigeoMype);
  const setUbigeo = useAyni((s) => s.setUbigeoMype);
  const nombre = useAyni((s) => s.nombreMype);
  const setNombre = useAyni((s) => s.setNombreMype);
  const alertas = useDatos((s) => s.alertas);

  const [textos, setTextos] = useState<Record<CampoNum, string>>(
    () => Object.fromEntries(CAMPOS.map((c) => [c.k, aTexto(entrada, c.k)])) as Record<CampoNum, string>,
  );
  const [errores, setErrores] = useState<Partial<Record<string, string>>>({});

  // Si el estado cambia desde fuera (p. ej. el modo /demo carga la MYPE), actualizamos los campos.
  useEffect(() => {
    setTextos((prev) => {
      const sig = { ...prev };
      let cambio = false;
      for (const c of CAMPOS) {
        const actual = c.k === "costosVariablesPct" ? Number(prev[c.k]) / 100 : Number(prev[c.k]);
        if (Math.abs(actual - (entrada[c.k] ?? 0)) > 1e-9) {
          sig[c.k] = aTexto(entrada, c.k);
          cambio = true;
        }
      }
      return cambio ? sig : prev;
    });
  }, [entrada]);

  const provincias = useMemo(() => {
    const m = new Map<string, typeof alertas>();
    for (const a of alertas) m.set(a.provincia, [...(m.get(a.provincia) ?? []), a]);
    return [...m.entries()].sort(([a], [b]) => a.localeCompare(b));
  }, [alertas]);

  const cambiar = (k: CampoNum, texto: string) => {
    const t = { ...textos, [k]: texto };
    setTextos(t);
    const num = (c: CampoNum) => {
      const raw = t[c].replace(",", ".").trim();
      const n = raw === "" ? 0 : Number(raw);
      return c === "costosVariablesPct" ? n / 100 : n;
    };
    const candidato: EntradaMype = {
      ...entrada,
      ventasMensuales: num("ventasMensuales"),
      costosVariablesPct: num("costosVariablesPct"),
      costosFijosMensuales: num("costosFijosMensuales"),
      cuotaActual: num("cuotaActual"),
      cajaDisponible: num("cajaDisponible"),
      ultimoCreditoMonto: num("ultimoCreditoMonto"),
    };
    const r = entradaMypeSchema.safeParse(candidato);
    if (r.success) {
      setErrores({});
      setEntrada(candidato); // recálculo en vivo, sin botón "calcular"
    } else {
      const f = r.error.flatten().fieldErrors as Record<string, string[] | undefined>;
      setErrores(Object.fromEntries(Object.entries(f).map(([kk, v]) => [kk, v?.[0]])));
    }
  };

  return (
    <div className={cn("grid gap-3", !compacto && "sm:grid-cols-2")}>
      {conDistrito && (
        <>
          <div className="grid gap-1">
            <Label htmlFor="nombre">Nombre del negocio (opcional)</Label>
            <Input id="nombre" value={nombre} placeholder="Ej.: Alpacas de la mesa" onChange={(e) => setNombre(e.target.value)} />
          </div>
          <div className="grid gap-1">
            <Label htmlFor="distrito">Distrito</Label>
            <Select id="distrito" value={ubigeo} onChange={(e) => setUbigeo(e.target.value)}>
              {provincias.map(([prov, ds]) => (
                <optgroup key={prov} label={prov}>
                  {ds.map((d) => (
                    <option key={d.ubigeo} value={d.ubigeo}>
                      {d.distrito}
                    </option>
                  ))}
                </optgroup>
              ))}
            </Select>
          </div>
        </>
      )}
      <div className={cn("grid gap-1", !compacto && "sm:col-span-2")}>
        <Label htmlFor="sector">Actividad del negocio</Label>
        <Select id="sector" value={entrada.sector} onChange={(e) => setEntrada({ sector: e.target.value as Sector })}>
          {SECTORES.map((s) => (
            <option key={s} value={s}>
              {SECTOR_LABEL[s]}
            </option>
          ))}
        </Select>
      </div>
      {CAMPOS.map((c) => {
        const valorNum = Number(textos[c.k].replace(",", ".")) || 0;
        const max = Math.max(c.max, Math.ceil((valorNum * 1.25) / c.paso) * c.paso);
        const pctRango = Math.min(100, (valorNum / max) * 100);
        return (
          <div key={c.k} className="grid gap-1" data-guia={c.k === "ventasMensuales" ? "datos" : undefined}>
            <Label htmlFor={c.k} className="flex items-center gap-1">
              {c.label}
              <InfoTip supuesto={c.ayuda} />
            </Label>
            <div className="relative">
              {c.prefijo && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-tinta-tenue">{c.prefijo}</span>}
              <Input
                id={c.k}
                inputMode="decimal"
                value={textos[c.k]}
                onChange={(e) => cambiar(c.k, e.target.value)}
                onFocus={(e) => e.target.select()}
                className={cn("tabular", c.prefijo && "pl-9", c.sufijo && "pr-8", errores[c.k] && "border-semaforo-rojo ring-1 ring-semaforo-rojo")}
                aria-invalid={!!errores[c.k]}
              />
              {c.sufijo && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-tinta-tenue">{c.sufijo}</span>}
            </div>
            <input
              type="range"
              className="rango"
              aria-label={`Ajustar: ${c.label}`}
              min={0}
              max={max}
              step={c.paso}
              value={Math.min(valorNum, max)}
              style={{ ["--p" as string]: `${pctRango}%` }}
              onChange={(e) => cambiar(c.k, e.target.value)}
            />
            {errores[c.k] && <p className="text-xs font-medium text-semaforo-rojo">{errores[c.k]}</p>}
          </div>
        );
      })}
    </div>
  );
}
