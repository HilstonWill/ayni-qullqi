import { ALERTAS, CARTERA, SUPUESTOS_BASE, evaluar, importe, nivelAlerta, simularCredito } from "@ayni/financial-engine";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../src/app";

const ORIGEN = "http://localhost:3000";
const app = createApp({ allowedOrigins: [ORIGEN], nodeEnv: "test" });
const api = (p: string) => `/api/v1${p}`;

async function sesion(a = app): Promise<string> {
  const r = await request(a).post(api("/demo/session"));
  expect(r.status).toBe(201);
  return r.body.data.token as string;
}

describe("sistema", () => {
  it("GET /health responde sin dependencias externas y con el sobre estándar", async () => {
    const r = await request(app).get(api("/health"));
    expect(r.status).toBe(200);
    expect(r.body.success).toBe(true);
    expect(r.body.data.status).toBe("ok");
    expect(r.body.meta).toEqual({ demo: true, methodologyVersion: "2.0.0" });
  });

  it("publica OpenAPI 3.1 con todas las rutas del contrato", async () => {
    const r = await request(app).get(api("/openapi.json"));
    expect(r.body.openapi).toBe("3.1.0");
    for (const p of ["/health", "/assumptions", "/alerts", "/portfolio", "/portfolio/{id}", "/buyers", "/state/indicators", "/financing/options", "/insurance/options", "/docs", "/openapi.json", "/demo/session", "/demo/reset", "/financial/diagnostic", "/financial/stress-test", "/financial/credit-simulation", "/financial/recommendations", "/portfolio/{id}/preapproval", "/portfolio/{id}/reschedule"]) {
      expect(r.body.paths).toHaveProperty([p]);
    }
    expect((await request(app).get(api("/docs"))).type).toMatch(/html/);
  });

  it("404 con código NOT_FOUND y sin stack trace", async () => {
    const r = await request(app).get(api("/no-existe"));
    expect(r.status).toBe(404);
    expect(r.body).toEqual({ success: false, error: { code: "NOT_FOUND", message: "Ruta no encontrada", details: [] } });
  });

  it("aplica cabeceras de Helmet", async () => {
    const r = await request(app).get(api("/health"));
    expect(r.headers["x-content-type-options"]).toBe("nosniff");
    expect(r.headers["x-powered-by"]).toBeUndefined();
  });
});

describe("CORS", () => {
  it("permite el origen exacto de la lista", async () => {
    const r = await request(app).get(api("/health")).set("Origin", ORIGEN);
    expect(r.headers["access-control-allow-origin"]).toBe(ORIGEN);
  });
  it("no permite orígenes ajenos ni comodines", async () => {
    const r = await request(app).get(api("/health")).set("Origin", "https://malicioso.example");
    expect(r.headers["access-control-allow-origin"]).toBeUndefined();
    const r2 = await request(app).get(api("/health")).set("Origin", "https://otro.vercel.app");
    expect(r2.headers["access-control-allow-origin"]).toBeUndefined();
  });
  it("el preflight admite X-Session-Token", async () => {
    const r = await request(app).options(api("/demo/reset")).set("Origin", ORIGEN).set("Access-Control-Request-Method", "POST").set("Access-Control-Request-Headers", "x-session-token,content-type");
    expect(r.status).toBe(204);
    expect(r.headers["access-control-allow-headers"]).toMatch(/X-Session-Token/i);
  });
});

describe("referencia", () => {
  it("alertas por período con nivel", async () => {
    const r = await request(app).get(api("/alerts?periodo=2027-01"));
    expect(r.body.data.length).toBe(ALERTAS.length);
    expect(["verde", "ambar", "rojo"]).toContain(r.body.data[0].nivel);
    expect(r.body.data[0].esDemo).toBe(true);
  });
  it("valida filtros: 422 con detalles", async () => {
    const r = await request(app).get(api("/alerts?periodo=2030-01"));
    expect(r.status).toBe(422);
    expect(r.body.error.code).toBe("VALIDATION_ERROR");
    expect(r.body.error.details[0].path).toBe("periodo");
  });
  it("catálogos de financiamiento y seguros con estado de verificación", async () => {
    const f = await request(app).get(api("/financing/options"));
    expect(f.body.data.every((o: { estadoVerificacion: string }) => ["pendiente", "verificado", "no_aplica"].includes(o.estadoVerificacion))).toBe(true);
    const s = await request(app).get(api("/insurance/options?riesgo=robo"));
    expect(s.body.data.length).toBeGreaterThan(0);
  });
  it("compradores ficticios filtrados por sector", async () => {
    const r = await request(app).get(api("/buyers?sector=textil"));
    expect(r.body.data.every((b: { sectores: string[]; esDemo: boolean }) => b.sectores.includes("textil") && b.esDemo)).toBe(true);
  });
});

describe("cartera", () => {
  it("36 clientes del seed sin sesión, importes como cadenas de 2 decimales", async () => {
    const r = await request(app).get(api("/portfolio"));
    expect(r.status).toBe(200);
    expect(r.body.data).toHaveLength(36);
    expect(r.body.meta.origen).toBe("seed");
    const conMonto = r.body.data.find((c: { monto: string | null }) => c.monto !== null);
    expect(conMonto.monto).toMatch(/^\d+\.\d{2}$/);
  });
  it("detalle 404 para un id inexistente y 422 para un id con formato inválido", async () => {
    expect((await request(app).get(api("/portfolio/C999"))).status).toBe(404);
    expect((await request(app).get(api("/portfolio/abc"))).status).toBe(422);
  });
  it("token inválido → 401", async () => {
    const r = await request(app).get(api("/portfolio")).set("X-Session-Token", "falso");
    expect(r.status).toBe(401);
    expect(r.body.error.code).toBe("UNAUTHORIZED");
  });
});

describe("sesiones demo y mutaciones", () => {
  const preaprobable = CARTERA.find((c) => evaluar({ entrada: c, riesgo: c.riesgoPrincipal, nivelAlerta: nivelAlerta(c.ubigeo, "2027-01"), supuestos: SUPUESTOS_BASE }).financiamiento.preaprobable)!;
  const bloqueado = CARTERA.find((c) => (evaluar({ entrada: c, riesgo: c.riesgoPrincipal, supuestos: SUPUESTOS_BASE }).escenarios?.severo.flujoLibre ?? 0) < 0)!;

  it("las mutaciones exigen sesión", async () => {
    const r = await request(app).post(api(`/portfolio/${preaprobable.id}/preapproval`));
    expect(r.status).toBe(401);
  });

  it("preaprueba, rechaza duplicados (409) y aísla sesiones", async () => {
    const t1 = await sesion();
    const t2 = await sesion();
    expect(t1).not.toBe(t2);
    expect(t1.length).toBeGreaterThanOrEqual(40);

    const r = await request(app).post(api(`/portfolio/${preaprobable.id}/preapproval`)).set("X-Session-Token", t1);
    expect(r.status).toBe(201);
    expect(r.body.data.decision.tipo).toBe("preaprobado");

    const dup = await request(app).post(api(`/portfolio/${preaprobable.id}/preapproval`)).set("X-Session-Token", t1);
    expect(dup.status).toBe(409);

    const en1 = await request(app).get(api(`/portfolio/${preaprobable.id}`)).set("X-Session-Token", t1);
    const en2 = await request(app).get(api(`/portfolio/${preaprobable.id}`)).set("X-Session-Token", t2);
    const seed = await request(app).get(api(`/portfolio/${preaprobable.id}`));
    expect(en1.body.data.decisionSimulada.tipo).toBe("preaprobado");
    expect(en2.body.data.decisionSimulada).toBeNull();
    expect(seed.body.data.decisionSimulada).toBeNull();

    const ind = await request(app).get(api("/state/indicators")).set("X-Session-Token", t1);
    expect(ind.body.data.respaldoSimulado).toBe(1);
    const ind2 = await request(app).get(api("/state/indicators")).set("X-Session-Token", t2);
    expect(ind2.body.data.respaldoSimulado).toBe(0);

    const reset = await request(app).post(api("/demo/reset")).set("X-Session-Token", t1);
    expect(reset.status).toBe(200);
    const tras = await request(app).get(api("/state/indicators")).set("X-Session-Token", t1);
    expect(tras.body.data.respaldoSimulado).toBe(0);
  });

  it("bloquea la preaprobación si el escenario severo es deficitario (409)", async () => {
    const t = await sesion();
    const r = await request(app).post(api(`/portfolio/${bloqueado.id}/preapproval`)).set("X-Session-Token", t);
    expect(r.status).toBe(409);
    expect(r.body.error.code).toBe("CONFLICT");
  });

  it("rechaza cuerpos con datos extra en mutaciones", async () => {
    const t = await sesion();
    const r = await request(app).post(api(`/portfolio/${preaprobable.id}/reschedule`)).set("X-Session-Token", t).send({ nombre: "Juan" });
    expect(r.status).toBe(422);
  });

  it("la sesión expira según el TTL", async () => {
    const corta = createApp({ allowedOrigins: [ORIGEN], sessionTtlMs: -1 });
    const t = await sesion(corta);
    const r = await request(corta).get(api("/portfolio")).set("X-Session-Token", t);
    expect(r.status).toBe(401);
  });

  it("respeta el límite de sesiones en memoria", async () => {
    const chica = createApp({ allowedOrigins: [ORIGEN], maxSessions: 2 });
    const a = await sesion(chica);
    await sesion(chica);
    await sesion(chica);
    expect((await request(chica).get(api("/portfolio")).set("X-Session-Token", a)).status).toBe(401);
  });
});

describe("financiero (solo fixtures)", () => {
  it("paridad navegador/servidor: la API devuelve lo mismo que el motor local", async () => {
    const c = CARTERA[0]!;
    const local = evaluar({ entrada: c, riesgo: c.riesgoPrincipal, nivelAlerta: nivelAlerta(c.ubigeo, "2027-01"), supuestos: SUPUESTOS_BASE });
    const r = await request(app).post(api("/financial/recommendations")).send({ clienteId: c.id, periodo: "2027-01" });
    expect(r.status).toBe(200);
    expect(r.body.data.financiamiento.decision).toBe(local.financiamiento.decision);
    expect(r.body.data.financiamiento.monto).toBe(importe(local.financiamiento.monto));
    const s = await request(app).post(api("/financial/stress-test")).send({ clienteId: c.id, periodo: "2027-01" });
    expect(s.body.data.escenarios.severo.flujoLibre).toBe(importe(local.escenarios!.severo.flujoLibre));
    const d = await request(app).post(api("/financial/diagnostic")).send({ clienteId: c.id });
    expect(d.body.data.diagnostico.nivel).toBe(local.diagnostico.nivel);
  });

  it("rechaza datos personales o texto libre en los POST financieros", async () => {
    const r = await request(app).post(api("/financial/diagnostic")).send({ clienteId: "C001", nombre: "Mi negocio", ventasMensuales: 5000 });
    expect(r.status).toBe(422);
    const r2 = await request(app).post(api("/financial/stress-test")).send({ ventasMensuales: 5000, sector: "textil" });
    expect(r2.status).toBe(422);
  });

  it("ajustes de escenario validados (días 0–30)", async () => {
    const r = await request(app).post(api("/financial/stress-test")).send({ clienteId: "C001", ajustes: { severo: { diasInterrupcion: 31 } } });
    expect(r.status).toBe(422);
  });

  it("simulación de crédito idéntica al motor y con 422 si gracia ≥ plazo", async () => {
    const r = await request(app).post(api("/financial/credit-simulation")).send({ monto: 2000, tea: 0.3, plazoMeses: 10 });
    expect(r.body.data.cuota).toBe(importe(simularCredito({ monto: 2000, tea: 0.3, plazoMeses: 10 }).cuota));
    expect(r.body.data.cuota).toBe("225.11");
    const bad = await request(app).post(api("/financial/credit-simulation")).send({ monto: 2000, tea: 0.3, plazoMeses: 6, graciaMeses: 6 });
    expect(bad.status).toBe(422);
  });

  it("JSON mal formado → 400", async () => {
    const r = await request(app).post(api("/financial/diagnostic")).set("Content-Type", "application/json").send("{mal");
    expect(r.status).toBe(400);
    expect(r.body.error.code).toBe("BAD_REQUEST");
  });

  it("nunca serializa Infinity ni NaN", async () => {
    const r = await request(app).post(api("/financial/stress-test")).send({ clienteId: "C001" });
    expect(JSON.stringify(r.body)).not.toMatch(/Infinity|NaN/);
  });
});

describe("límite de solicitudes", () => {
  it("responde 429 con el sobre de error", async () => {
    const lim = createApp({ allowedOrigins: [ORIGEN], rateLimitMax: 2 });
    await request(lim).get(api("/health"));
    await request(lim).get(api("/health"));
    const r = await request(lim).get(api("/health"));
    expect(r.status).toBe(429);
    expect(r.body.error.code).toBe("RATE_LIMITED");
  });
});
