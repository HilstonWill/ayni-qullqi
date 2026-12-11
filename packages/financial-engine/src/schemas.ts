import { z } from "zod";
import { ALIAS_ESCENARIO, ESCENARIOS, NIVELES, RIESGOS, SECTORES } from "./types";

const finito = (campo: string) =>
  z.number({ error: (iss) => (iss.input === undefined ? `${campo} es obligatorio` : `${campo} debe ser un número finito`) });

export const montoSchema = (campo: string) => finito(campo).min(0, `${campo} no puede ser negativo`);
export const fraccionSchema = (campo: string) =>
  finito(campo).min(0, `${campo} no puede ser negativo`).max(1, `${campo} no puede superar 1 (100 %)`);

/** null = "no sé" (dato desconocido; nunca se convierte a cero). */
const montoODesconocido = (campo: string) => montoSchema(campo).nullable();

export const sectorSchema = z.enum(SECTORES);
export const nivelSchema = z.enum(NIVELES);
export const riesgoSchema = z.enum(RIESGOS);
export const escenarioSchema = z.enum(ESCENARIOS);
/** Acepta los alias del proyecto previo (moderada/fuerte). */
export const escenarioConAliasSchema = z
  .string()
  .refine((v) => v in ALIAS_ESCENARIO, "Escenario inválido")
  .transform((v) => ALIAS_ESCENARIO[v]!);

export const entradaMypeSchema = z
  .object({
    sector: sectorSchema,
    ventasMensuales: montoODesconocido("Las ventas"),
    costosVariablesPct: fraccionSchema("Los costos variables").nullable(),
    costosFijosMensuales: montoODesconocido("Los costos fijos"),
    cuotaActual: montoODesconocido("La cuota actual"),
    cajaDisponible: montoODesconocido("La caja disponible"),
    ultimoCreditoMonto: montoODesconocido("El último crédito").optional(),
    tea: finito("La TEA").min(0).max(3, "TEA fuera de rango").nullable().optional(),
    inventario: montoODesconocido("El inventario").optional(),
    cuentasPorCobrar: montoODesconocido("Las cuentas por cobrar").optional(),
    cuentasPorPagar: montoODesconocido("Las cuentas por pagar").optional(),
    deudaTotal: montoODesconocido("La deuda total").optional(),
    fondoEmergencia: montoODesconocido("El fondo de emergencia").optional(),
    fondoEmergenciaSeparado: z.boolean().optional(),
    formalizacion: z.enum(["informal", "en_proceso", "formal"]).nullable().optional(),
    registraVentas: z.boolean().nullable().optional(),
    registraGastos: z.boolean().nullable().optional(),
    separaFinanzas: z.boolean().nullable().optional(),
    tieneSeguro: z.boolean().nullable().optional(),
    tienePlanContinuidad: z.boolean().nullable().optional(),
  })
  .strict();

const parametrosBase = z
  .object({
    caidaVentas: fraccionSchema("La caída de ventas"),
    alzaCostos: finito("El alza de costos").min(0, "El alza no puede ser negativa").max(5, "Alza fuera de rango"),
    diasInterrupcion: finito("Los días sin operar").min(0, "Mínimo 0 días").max(30, "Máximo 30 días"),
    duracionMeses: z.number().int("La duración debe ser entera").min(1, "Mínimo 1 mes").max(24, "Máximo 24 meses"),
  })
  .strict();

export const parametrosEscenarioSchema = parametrosBase
  .extend({
    perdidaExtraordinaria: montoSchema("La pérdida extraordinaria"),
    mesPerdida: z.number().int().min(0).max(24),
  })
  .strict();

export const ajustesEscenarioSchema = parametrosEscenarioSchema.partial();

const porEscenario = z.object({ normal: fraccionSchema("Tasa"), moderado: fraccionSchema("Tasa"), severo: fraccionSchema("Tasa") }).strict();

export const supuestosSchema = z
  .object({
    version: z.string(),
    caidasSequia: z.object(Object.fromEntries(SECTORES.map((s) => [s, porEscenario])) as Record<(typeof SECTORES)[number], typeof porEscenario>).strict(),
    alzaCostosSequia: z.object({ normal: finito("Alza").min(0), moderado: finito("Alza").min(0), severo: finito("Alza").min(0) }).strict(),
    duracionSequia: z.object({ moderado: z.number().int().min(1).max(24), severo: z.number().int().min(1).max(24) }).strict(),
    presetsRiesgo: z.partialRecord(
      riesgoSchema,
      z.object({ etiqueta: z.string(), moderado: parametrosBase, severo: parametrosBase }).strict(),
    ),
    tea: finito("La TEA").min(0).max(3),
    factorSeguridad: fraccionSchema("El factor de seguridad"),
    plazoMeses: z.number().int().min(2).max(120),
    graciaPorNivel: z.object({ verde: z.number().int().min(0), ambar: z.number().int().min(0), rojo: z.number().int().min(0) }).strict(),
    topeMaximo: montoSchema("El tope"),
    topePctUltimoCredito: fraccionSchema("El % del último crédito"),
    montoMinimo: montoSchema("El monto mínimo"),
    umbralReservaMeses: finito("Umbral de reserva").min(0),
    umbralCobertura: finito("Umbral de cobertura").min(0),
    horizonteMeses: z.number().int().min(1).max(36),
  })
  .strict();

export const creditoSchema = z
  .object({
    monto: finito("El monto").positive("El monto debe ser mayor que 0"),
    tea: finito("La TEA").min(0).max(3),
    plazoMeses: z.number().int("El plazo debe ser entero").positive("El plazo debe ser positivo").max(120),
    graciaMeses: z.number().int().min(0).default(0),
    comisiones: montoSchema("Las comisiones").default(0),
    seguros: montoSchema("Los seguros").default(0),
  })
  .strict()
  .refine((c) => c.graciaMeses < c.plazoMeses, { message: "La gracia debe ser menor que el plazo", path: ["graciaMeses"] });

export type EntradaMypeInput = z.input<typeof entradaMypeSchema>;
export type CreditoInput = z.input<typeof creditoSchema>;
