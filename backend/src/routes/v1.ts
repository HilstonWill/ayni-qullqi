import { Router } from "express";
import { ok } from "../lib/respond";
import { sesionOpcional, sesionRequerida } from "../middleware/session";
import { fixtures } from "../repositories/fixtures";
import type { SessionStore } from "../repositories/sessions";
import { evaluarFixture, simular } from "../services/financial";
import { detalleCliente, indicadores, listarCartera, preaprobar, reprogramar } from "../services/portfolio";
import {
  clienteIdSchema,
  cuerpoVacioSchema,
  filtrosAlertasSchema,
  filtrosCarteraSchema,
  filtrosCompradoresSchema,
  filtrosSegurosSchema,
  periodoQuerySchema,
  simulacionCreditoSchema,
  solicitudFixtureSchema,
} from "../services/schemas";
import { docsHtml, openapi } from "./openapi";

export function v1Router(store: SessionStore): Router {
  const r = Router();
  r.use(sesionOpcional(store));

  // Health sin dependencias externas.
  r.get("/health", (req, res) => ok(res, { status: "ok", time: new Date().toISOString(), uptimeSeconds: Math.round(process.uptime()) }));

  r.get("/openapi.json", (_req, res) => res.json(openapi));
  r.get("/docs", (_req, res) => res.type("html").send(docsHtml));

  r.get("/assumptions", (_req, res) => ok(res, fixtures.supuestos));

  r.get("/alerts", (req, res) => {
    const f = filtrosAlertasSchema.parse(req.query);
    const lista = fixtures.alertas
      .filter((a) => (!f.provincia || a.provincia === f.provincia) && (!f.nivel || !f.periodo || a.niveles[f.periodo] === f.nivel))
      .map((a) => (f.periodo ? { ...a, nivel: a.niveles[f.periodo], periodo: f.periodo } : a));
    ok(res, lista, 200, { total: lista.length });
  });

  r.get("/portfolio", (req, res) => {
    const f = filtrosCarteraSchema.parse(req.query);
    const lista = listarCartera(f, req.sesion);
    ok(res, lista, 200, { total: lista.length, periodo: f.periodo, origen: req.sesion ? "sesion" : "seed" });
  });

  r.get("/portfolio/:id", (req, res) => {
    const id = clienteIdSchema.parse(req.params.id);
    const { periodo } = periodoQuerySchema.parse(req.query);
    ok(res, detalleCliente(id, periodo, req.sesion), 200, { origen: req.sesion ? "sesion" : "seed" });
  });

  r.post("/portfolio/:id/preapproval", sesionRequerida, (req, res) => {
    const id = clienteIdSchema.parse(req.params.id);
    cuerpoVacioSchema.parse(req.body ?? {});
    const { periodo } = periodoQuerySchema.parse(req.query);
    ok(res, preaprobar(id, periodo, req.sesion!), 201);
  });

  r.post("/portfolio/:id/reschedule", sesionRequerida, (req, res) => {
    const id = clienteIdSchema.parse(req.params.id);
    cuerpoVacioSchema.parse(req.body ?? {});
    ok(res, reprogramar(id, req.sesion!), 201);
  });

  r.get("/buyers", (req, res) => {
    const f = filtrosCompradoresSchema.parse(req.query);
    const lista = fixtures.compradores.filter(
      (b) => (!f.sector || b.sectores.includes(f.sector)) && (!f.provincia || b.provincias.includes(f.provincia) || b.provincias.includes("Todas")),
    );
    ok(res, lista, 200, { total: lista.length });
  });

  r.get("/state/indicators", (req, res) => {
    const { periodo } = periodoQuerySchema.parse(req.query);
    ok(res, indicadores(periodo, req.sesion), 200, { origen: req.sesion ? "sesion" : "seed" });
  });

  r.get("/financing/options", (_req, res) => ok(res, fixtures.financiamiento));

  r.get("/insurance/options", (req, res) => {
    const f = filtrosSegurosSchema.parse(req.query);
    ok(res, fixtures.seguros.filter((s) => (!f.riesgo || s.riesgos.includes(f.riesgo)) && (!f.sector || s.sectores.includes(f.sector))));
  });

  r.get("/sources", (_req, res) => ok(res, fixtures.fuentes));

  r.post("/demo/session", (_req, res) => {
    const { token, sesion } = store.crear();
    ok(res, { token, expiresAt: new Date(sesion.expira).toISOString() }, 201);
  });

  r.post("/demo/reset", sesionRequerida, (req, res) => {
    cuerpoVacioSchema.parse(req.body ?? {});
    store.reiniciar(req.sesionToken!);
    ok(res, { reset: true });
  });

  r.post("/financial/diagnostic", (req, res) => {
    const ev = evaluarFixture(solicitudFixtureSchema.parse(req.body));
    ok(res, { clienteId: ev.clienteId, diagnostico: ev.diagnostico });
  });

  r.post("/financial/stress-test", (req, res) => {
    const ev = evaluarFixture(solicitudFixtureSchema.parse(req.body));
    ok(res, { clienteId: ev.clienteId, riesgo: ev.riesgo, nivelAlerta: ev.nivelAlerta, escenarios: ev.escenarios });
  });

  r.post("/financial/recommendations", (req, res) => {
    const ev = evaluarFixture(solicitudFixtureSchema.parse(req.body));
    ok(res, { clienteId: ev.clienteId, financiamiento: ev.financiamiento, reglas: ev.reglas });
  });

  r.post("/financial/credit-simulation", (req, res) => {
    ok(res, simular(simulacionCreditoSchema.parse(req.body)));
  });

  return r;
}
