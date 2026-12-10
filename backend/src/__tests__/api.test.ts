import request from "supertest";
import { describe, expect, it } from "vitest";
import { createApp } from "../app";

const app = createApp();

describe("API", () => {
  it("GET /health", async () => {
    const r = await request(app).get("/health");
    expect(r.status).toBe(200);
    expect(r.body.ok).toBe(true);
  });

  it("GET /api/alerts?mes=ene devuelve los distritos de Cusco", async () => {
    const r = await request(app).get("/api/alerts?mes=ene");
    expect(r.body.alertas.length).toBeGreaterThan(100);
    expect(["verde", "ambar", "rojo"]).toContain(r.body.alertas[0].nivel);
  });

  it("GET /api/portfolio devuelve 36 clientes con recomendación", async () => {
    const r = await request(app).get("/api/portfolio");
    expect(r.body.clientes).toHaveLength(36);
    expect(r.body.clientes[0].recomendacion.nivelGlobal).toBeDefined();
  });

  it("POST /api/stress valida con Zod", async () => {
    const r = await request(app).post("/api/stress").send({ entrada: { sector: "textil", ventasMensuales: -5 } });
    expect(r.status).toBe(400);
  });

  it("POST /api/stress calcula los 3 escenarios", async () => {
    const r = await request(app)
      .post("/api/stress")
      .send({
        entrada: {
          sector: "textil",
          ventasMensuales: 6000,
          costosVariablesPct: 0.45,
          costosFijosMensuales: 900,
          cuotaActual: 250,
          cajaDisponible: 3000,
          ultimoCreditoMonto: 8000,
        },
        nivelDistrito: "rojo",
      });
    expect(r.status).toBe(200);
    expect(Object.keys(r.body.escenarios)).toEqual(["normal", "moderada", "fuerte"]);
    expect(r.body.recomendacion.textoSimple).toMatch(/S\//);
  });
});
