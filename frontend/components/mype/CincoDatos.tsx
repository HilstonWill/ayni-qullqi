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
        <Label htmlFor="sector">¿A qué se dedica su negocio?</Label>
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
        label="1. ¿Cuánto vende en un mes normal?"
        porque="Para saber cuánto dinero entra a su negocio."
        ejemplo="un taller de telares vende 4 o 5 telares al mes, de S/ 1,200 a S/ 6,000 cada uno."
        calculadora="cantidad_precio"
        prefijo="S/"
        valor={e.ventasMensuales}
        onChange={(v) => set({ ventasMensuales: v })}
        max={30000}
        paso={100}
        deslizador={!compacto}
      />
      <CampoNumero
        label="2. De cada S/ 100 que vende, ¿cuánto se va en materiales?"
        porque="Si suben los insumos, este gasto sube y le queda menos."
        ejemplo="en el taller de telares, madera, alambre, pernos, lana y peines se llevan casi S/ 65 de cada S/ 100."
        opcionesNoSe={[
          { texto: "Poco: S/ 30", valor: 0.3 },
          { texto: "La mitad: S/ 50", valor: 0.5 },
          { texto: "Casi todo: S/ 70", valor: 0.7 },
        ]}
        sufijo="%"
        porcentaje
        valor={e.costosVariablesPct}
        onChange={(v) => set({ costosVariablesPct: v })}
        deslizador={!compacto}
      />
      <CampoNumero
        label="3. ¿Cuánto paga cada mes aunque no venda?"
        porque="Estos pagos llegan igual en los meses malos. Incluya lo de su casa."
        ejemplo="el taller de telares gasta S/ 500 del taller y unos S/ 1,200 de la familia."
        calculadora="suma_gastos"
        prefijo="S/"
        valor={e.costosFijosMensuales}
        onChange={(v) => set({ costosFijosMensuales: v })}
        max={15000}
        paso={50}
        deslizador={!compacto}
      />
      <CampoNumero
        label="4. ¿Cuánto paga de cuota de préstamos al mes?"
        porque="Para no sumarle otra cuota que no pueda pagar."
        ejemplo="si no tiene préstamos, escriba 0. Si tiene, está en su cronograma de pagos."
        opcionesNoSe={[{ texto: "No tengo préstamos: S/ 0", valor: 0 }]}
        prefijo="S/"
        valor={e.cuotaActual}
        onChange={(v) => set({ cuotaActual: v })}
        max={5000}
        paso={10}
        deslizador={!compacto}
      />
      <CampoNumero
        label="5. ¿Cuánto tiene ahorrado hoy?"
        porque="Es lo que le salva en un mes malo: efectivo, cuenta o billetera."
        ejemplo="el taller de telares empieza la temporada baja con unos S/ 2,000."
        opcionesNoSe={[
          { texto: "Nada", valor: 0 },
          { texto: "Unos S/ 500", valor: 500 },
          { texto: "Unos S/ 2,000", valor: 2000 },
          { texto: "Más de S/ 5,000", valor: 5000 },
        ]}
        prefijo="S/"
        valor={e.cajaDisponible}
        onChange={(v) => set({ cajaDisponible: v })}
        max={50000}
        paso={100}
        deslizador={!compacto}
      />
      {conCredito && (
        <CampoNumero
          label="¿De cuánto fue su último préstamo? (opcional)"
          porque="Las cajas suelen prestar según lo que ya le prestaron y usted pagó."
          ejemplo="el taller de telares saca de 1 a 3 créditos al año, de hasta S/ 20,000."
          opcionesNoSe={[{ texto: "Nunca tuve préstamo", valor: 0 }]}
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
