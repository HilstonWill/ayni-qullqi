import { evaluar, nivelAlerta, simularCredito, type CreditoInput } from "@ayni/financial-engine";
import { notFound } from "../lib/errors";
import { buscarCliente, fixtures } from "../repositories/fixtures";
import type { z } from "zod";
import type { solicitudFixtureSchema } from "./schemas";

export type SolicitudFixture = z.infer<typeof solicitudFixtureSchema>;

export function evaluarFixture(s: SolicitudFixture) {
  const c = buscarCliente(s.clienteId);
  if (!c) throw notFound(`No existe el cliente ficticio ${s.clienteId}`);
  const periodo = s.periodo ?? "2027-01";
  return {
    clienteId: c.id,
    periodo,
    ...evaluar({
      entrada: c,
      riesgo: s.riesgo ?? c.riesgoPrincipal,
      nivelAlerta: nivelAlerta(c.ubigeo, periodo, fixtures.alertas),
      supuestos: fixtures.supuestos,
      ajustes: s.ajustes,
    }),
  };
}

export const simular = (c: CreditoInput) => simularCredito(c);
