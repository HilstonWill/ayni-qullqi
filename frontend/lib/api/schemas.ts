// Esquemas Zod de las respuestas que consume el frontend. Importes: cadenas "1234.50" → number.
import { DECISIONES_LISTA, NIVELES, RIESGOS, SECTORES } from "./constantes";
import { z } from "zod";

const importe = z.string().regex(/^-?\d+\.\d{2}$/).transform(Number);
const importeONull = importe.nullable();

export const healthSchema = z.object({ status: z.literal("ok"), time: z.string() }).passthrough();
export const sesionSchema = z.object({ token: z.string().min(20), expiresAt: z.string() });

export const decisionSchema = z.object({ tipo: z.enum(["preaprobado", "reprogramacion"]), monto: importe, fecha: z.string() });

export const filaCarteraSchema = z.object({
  id: z.string(),
  nombre: z.string(),
  ubigeo: z.string(),
  distrito: z.string(),
  provincia: z.string(),
  sector: z.enum(SECTORES),
  riesgoPrincipal: z.enum(RIESGOS),
  nivelAlerta: z.enum(NIVELES),
  nivelDiagnostico: z.enum(NIVELES).nullable(),
  decisionFinanciamiento: z.enum(DECISIONES_LISTA),
  monto: importeONull,
  cuota: importeONull,
  flujoLibre: importeONull,
  brecha: importeONull,
  preaprobable: z.boolean(),
  bloqueo: z.string().nullable(),
  decisionSimulada: decisionSchema.nullable(),
  esDemo: z.literal(true),
});
export type FilaCartera = z.infer<typeof filaCarteraSchema>;
export const carteraSchema = z.array(filaCarteraSchema);

export const indicadoresSchema = z
  .object({
    periodo: z.string(),
    total: z.number(),
    diagnosticadas: z.number(),
    enRiesgo: z.number(),
    conDeficitSevero: z.number(),
    brechaAgregada: importe,
    respaldoSimulado: z.number(),
    montoPreaprobado: importe,
    cobertura: z.number().nullable(),
    coberturaDenominador: z.string(),
    porDistrito: z.array(
      z.object({
        ubigeo: z.string(),
        distrito: z.string(),
        provincia: z.string(),
        nivelAlerta: z.enum(NIVELES),
        mypes: z.number(),
        enRiesgo: z.number(),
        conDeficitSevero: z.number(),
        brecha: importe,
        respaldadas: z.number(),
      }),
    ),
    porRiesgo: z.record(z.string(), z.number()),
    distritosConAlerta: z.object({ verde: z.number(), ambar: z.number(), rojo: z.number() }),
    nota: z.string(),
  })
  .passthrough();

export const accionSchema = z.object({ id: z.string(), decision: decisionSchema, aviso: z.string() });
