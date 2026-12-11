"use client";
import { SECTORES, type Sector } from "@ayni/financial-engine";
import { Label, Select } from "@/components/ui/form";
import { SECTOR_LABEL } from "@/lib/labels";
import { cn } from "@/lib/utils";
import { useMype } from "@/store/mype";
import { CampoNumero } from "./CampoNumero";

/** Los cinco datos esenciales (+ sector y último crédito). Recalcula en vivo, sin botón «calcular». */
export function CincoDatos({ compacto = false, conCredito = true }: { compacto?: boolean; conCredito?: boolean }) {
  const e = useMype((s) => s.entrada);
  const set = useMype((s) => s.setEntrada);
  return (
    <div className={cn("grid gap-3", !compacto && "sm:grid-cols-2")}>
      <div className={cn("grid gap-1", !compacto && "sm:col-span-2")}>
        <Label htmlFor="sector">Actividad del negocio</Label>
        <Select id="sector" value={e.sector} onChange={(ev) => set({ sector: ev.target.value as Sector })}>
          {SECTORES.map((s) => (
            <option key={s} value={s}>
              {SECTOR_LABEL[s]}
            </option>
          ))}
        </Select>
      </div>
      <CampoNumero
        dataGuia="datos"
        label="1. Ventas de un mes normal"
        ayuda="Promedio de lo que vende al mes en meses normales."
        prefijo="S/"
        valor={e.ventasMensuales}
        onChange={(v) => set({ ventasMensuales: v })}
        max={30000}
        paso={100}
        deslizador={!compacto}
      />
      <CampoNumero
        label="2. Costos que suben con la venta"
        ayuda="Insumos, mercadería, materia prima: qué parte de cada S/ 100 vendido se gasta."
        sufijo="%"
        porcentaje
        valor={e.costosVariablesPct}
        onChange={(v) => set({ costosVariablesPct: v })}
        deslizador={!compacto}
      />
      <CampoNumero
        label="3. Gastos fijos del mes"
        ayuda="Alquiler, sueldos, luz, transporte: lo que paga venda o no venda."
        prefijo="S/"
        valor={e.costosFijosMensuales}
        onChange={(v) => set({ costosFijosMensuales: v })}
        max={15000}
        paso={50}
        deslizador={!compacto}
      />
      <CampoNumero
        label="4. Cuota que ya paga"
        ayuda="Cuota mensual de sus créditos actuales. Escriba 0 si no tiene deudas."
        prefijo="S/"
        valor={e.cuotaActual}
        onChange={(v) => set({ cuotaActual: v })}
        max={5000}
        paso={10}
        deslizador={!compacto}
      />
      <CampoNumero
        label="5. Caja: efectivo y ahorros"
        ayuda="Dinero disponible hoy. Si su fondo de emergencia ya está aquí, no lo sume otra vez."
        prefijo="S/"
        valor={e.cajaDisponible}
        onChange={(v) => set({ cajaDisponible: v })}
        max={50000}
        paso={100}
        deslizador={!compacto}
      />
      {conCredito && (
        <CampoNumero
          label="Último crédito recibido (opcional)"
          ayuda="Sirve para el tope demo del crédito: el menor entre 50 % del último crédito y S/ 10,000. Sin historial no se estima monto."
          prefijo="S/"
          valor={e.ultimoCreditoMonto ?? null}
          onChange={(v) => set({ ultimoCreditoMonto: v })}
          max={30000}
          paso={500}
        />
      )}
    </div>
  );
}
