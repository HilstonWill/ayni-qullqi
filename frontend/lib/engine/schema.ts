import { z } from "zod";
import { SECTORES } from "./types";

const montoNoNegativo = (campo: string) =>
  z.number({ invalid_type_error: `${campo} debe ser un número` }).finite().min(0, `${campo} no puede ser negativo`);

export const entradaMypeSchema = z.object({
  sector: z.enum(SECTORES as [string, ...string[]]),
  ventasMensuales: montoNoNegativo("Las ventas"),
  costosVariablesPct: z
    .number()
    .finite()
    .min(0, "Los costos variables no pueden ser negativos")
    .max(1, "Los costos variables no pueden superar el 100 % de las ventas"),
  costosFijosMensuales: montoNoNegativo("Los costos fijos"),
  cuotaActual: montoNoNegativo("La cuota actual"),
  cajaDisponible: montoNoNegativo("La caja disponible"),
  ultimoCreditoMonto: montoNoNegativo("El último crédito").optional(),
  tea: z.number().finite().min(0).max(3, "TEA fuera de rango").optional(),
});

const nivelSchema = z.enum(["verde", "ambar", "rojo"]);
const tasa = z.number().finite().min(0).max(1);
const porEscenario = z.object({ normal: tasa, moderada: tasa, fuerte: tasa });

export const supuestosSchema = z.object({
  caidas: z.object({
    alpaca_fibra: porEscenario,
    agricola: porEscenario,
    agroindustria: porEscenario,
    textil: porEscenario,
    servicios: porEscenario,
  }),
  alzaCostos: porEscenario,
  tea: z.number().finite().min(0).max(3),
  factorSeguridad: tasa,
  plazoMeses: z.number().int().min(3).max(60),
  plazoMesesAmbar: z.number().int().min(3).max(60),
  graciaPorNivel: z.object({ verde: z.number().int().min(0), ambar: z.number().int().min(0), rojo: z.number().int().min(0) }),
  topeMaximo: z.number().finite().min(0),
  topePctUltimoCredito: tasa,
  topeSinHistorial: z.number().finite().min(0),
  montoMinimo: z.number().finite().min(0),
  mesesAlertaCaja: z.number().finite().min(0),
  moraEvitadaPct: tasa,
  garantiaPctAgro: tasa,
  garantiaPctOtros: tasa,
});

export const pruebaRequestSchema = z.object({
  entrada: entradaMypeSchema,
  nivelDistrito: nivelSchema.default("verde"),
  supuestos: supuestosSchema.optional(),
});

export type EntradaMypeInput = z.infer<typeof entradaMypeSchema>;
