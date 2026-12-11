import { ajustesEscenarioSchema, creditoSchema, nivelSchema, PERIODOS, riesgoSchema, sectorSchema } from "@ayni/financial-engine";
import { z } from "zod";

export const periodoSchema = z.enum(PERIODOS);
export const clienteIdSchema = z.string().regex(/^C\d{3}$/, "Identificador de cliente ficticio inválido (ej. C001)");

/**
 * Los POST financieros aceptan SOLO identificadores de fixtures y parámetros demo:
 * sin datos personales ni texto libre. El cálculo con datos reales ocurre en el navegador.
 */
export const solicitudFixtureSchema = z
  .object({
    clienteId: clienteIdSchema,
    riesgo: riesgoSchema.optional(),
    periodo: periodoSchema.optional(),
    ajustes: z
      .object({ normal: ajustesEscenarioSchema.optional(), moderado: ajustesEscenarioSchema.optional(), severo: ajustesEscenarioSchema.optional() })
      .strict()
      .optional(),
  })
  .strict();

export const simulacionCreditoSchema = creditoSchema;

export const filtrosCarteraSchema = z
  .object({
    periodo: periodoSchema.default("2027-01"),
    distrito: z.string().max(60).optional(),
    provincia: z.string().max(60).optional(),
    sector: sectorSchema.optional(),
    nivel: nivelSchema.optional(),
  })
  .strict();

export const filtrosAlertasSchema = z
  .object({ periodo: periodoSchema.optional(), provincia: z.string().max(60).optional(), nivel: nivelSchema.optional() })
  .strict();

export const filtrosCompradoresSchema = z.object({ sector: sectorSchema.optional(), provincia: z.string().max(60).optional() }).strict();
export const filtrosSegurosSchema = z.object({ riesgo: riesgoSchema.optional(), sector: sectorSchema.optional() }).strict();
export const periodoQuerySchema = z.object({ periodo: periodoSchema.default("2027-01") }).strict();
export const cuerpoVacioSchema = z.object({}).strict();
