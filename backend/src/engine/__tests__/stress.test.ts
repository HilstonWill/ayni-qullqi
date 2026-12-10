import { describe, expect, it } from "vitest";
import supuestosJson from "../../data/assumptions.json";
import portfolio from "../../data/portfolio.json";
import { cuotaConGracia, cuotaFrancesa, tasaMensual } from "../loan";
import { calcularTope, recomendar } from "../recommend";
import { entradaMypeSchema } from "../schema";
import { calcularEscenarios } from "../stress";
import { SECTORES, type EntradaMype, type Nivel, type Supuestos } from "../types";

const S = supuestosJson as Supuestos;

const base: EntradaMype = {
  sector: "alpaca_fibra",
  ventasMensuales: 5000,
  costosVariablesPct: 0.4,
  costosFijosMensuales: 800,
  cuotaActual: 300,
  cajaDisponible: 4000,
  ultimoCreditoMonto: 6000,
};

describe("cuota francesa", () => {
  it("coincide con el cálculo a mano (P = 2,000, TEA 30 %, n = 10)", () => {
    // A mano: i = 1.30^(1/12) − 1 = 0.0221044506
    // cuota = 2000 × 0.0221044506 / (1 − 1.0221044506^−10) = 225.1117
    const i = tasaMensual(0.3);
    expect(i).toBeCloseTo(0.0221044506, 9);
    expect(cuotaFrancesa(2000, 10, i)).toBeCloseTo(225.1117, 3);
  });

  it("con tasa 0 reparte el capital en partes iguales", () => {
    expect(cuotaFrancesa(1200, 12, 0)).toBe(100);
  });

  it("la gracia capitaliza intereses y sube la cuota", () => {
    const i = tasaMensual(0.3);
    expect(cuotaConGracia(2000, 12, 2, i)).toBeGreaterThan(cuotaFrancesa(2000, 12, i));
  });
});

describe("escenarios", () => {
  it("el escenario fuerte nunca da más ventas que el moderado (todos los sectores)", () => {
    for (const sector of SECTORES) {
      for (const ventas of [0, 1000, 5000, 25000]) {
        const esc = calcularEscenarios({ ...base, sector, ventasMensuales: ventas }, S);
        expect(esc.fuerte.ventas).toBeLessThanOrEqual(esc.moderada.ventas);
        expect(esc.moderada.ventas).toBeLessThanOrEqual(esc.normal.ventas);
      }
    }
  });

  it("aplica las fórmulas de la sección 7.2", () => {
    const esc = calcularEscenarios(base, S);
    // fuerte: ventas 5000×0.6 = 3000; cv 0.4×1.2 = 0.48; margen 3000×0.52 − 800 = 760; flujo 460
    expect(esc.fuerte.ventas).toBeCloseTo(3000);
    expect(esc.fuerte.margenOperativo).toBeCloseTo(760);
    expect(esc.fuerte.flujoLibre).toBeCloseTo(460);
    expect(esc.fuerte.cuotaMaximaPagable).toBeCloseTo(230);
    expect(esc.fuerte.mesesQueAguantaCaja).toBe("∞");
  });

  it("calcula los meses que aguanta la caja si el flujo es negativo", () => {
    const esc = calcularEscenarios({ ...base, costosFijosMensuales: 1260 }, S);
    // fuerte: margen 3000×0.52 − 1260 = 300; flujo 0 → ∞ ; subimos la cuota para que sea negativo
    const esc2 = calcularEscenarios({ ...base, costosFijosMensuales: 1260, cuotaActual: 500 }, S);
    expect(esc.fuerte.flujoLibre).toBeCloseTo(0);
    expect(esc2.fuerte.flujoLibre).toBeCloseTo(-200);
    expect(esc2.fuerte.mesesQueAguantaCaja).toBeCloseTo(20);
  });
});

describe("recomendación", () => {
  it("una MYPE con flujo fuerte negativo no recibe crédito", () => {
    const e: EntradaMype = { ...base, costosFijosMensuales: 1500, cuotaActual: 400 };
    const { escenarios, recomendacion } = recomendar(e, "rojo", S);
    expect(escenarios.fuerte.flujoLibre).toBeLessThan(0);
    expect(recomendacion.tipo).not.toBe("credito");
  });

  it("en ningún cliente de la cartera con flujo fuerte negativo se recomienda crédito", () => {
    for (const c of portfolio as EntradaMype[]) {
      for (const n of ["verde", "ambar", "rojo"] as Nivel[]) {
        const { escenarios, recomendacion } = recomendar(c, n, S);
        if (escenarios.fuerte.flujoLibre < 0) expect(recomendacion.tipo).not.toBe("credito");
      }
    }
  });

  it("verde: el crédito es pagable incluso con sequía fuerte", () => {
    const { escenarios, recomendacion } = recomendar(base, "rojo", S);
    expect(recomendacion.tipo).toBe("credito");
    expect(recomendacion.nivelGlobal).toBe("verde");
    expect(recomendacion.graciaMeses).toBe(2);
    expect(escenarios.fuerte.flujoLibre - recomendacion.cuota).toBeGreaterThanOrEqual(0);
    expect(recomendacion.monto % 100).toBe(0);
  });

  it("el monto nunca supera el tope", () => {
    const casos: EntradaMype[] = [
      { ...base, ventasMensuales: 80000, cajaDisponible: 50000, ultimoCreditoMonto: 100000 },
      { ...base, ventasMensuales: 30000, ultimoCreditoMonto: 2000 },
      { ...base, ventasMensuales: 30000, ultimoCreditoMonto: undefined },
      ...(portfolio as EntradaMype[]),
    ];
    for (const e of casos) {
      const { recomendacion } = recomendar(e, "verde", S);
      const tope = calcularTope(e, S);
      expect(tope).toBeLessThanOrEqual(S.topeMaximo);
      expect(recomendacion.monto).toBeLessThanOrEqual(tope);
      expect(recomendacion.creditoAlternativo?.monto ?? 0).toBeLessThanOrEqual(tope);
    }
  });

  it("ámbar: solo pagable en moderada → venta anticipada con crédito puente alternativo", () => {
    // fuerte: 3000×0.52 − 800 − 900 = −140 ; moderada: 4000×0.56 − 800 − 900 = 540
    const e: EntradaMype = { ...base, cuotaActual: 900 };
    const { escenarios, recomendacion } = recomendar(e, "ambar", S);
    expect(escenarios.fuerte.flujoLibre).toBeLessThan(0);
    expect(escenarios.moderada.flujoLibre).toBeGreaterThan(0);
    expect(recomendacion.nivelGlobal).toBe("ambar");
    expect(recomendacion.tipo).toBe("venta_anticipada");
    expect(recomendacion.creditoAlternativo?.plazoMeses).toBe(S.plazoMesesAmbar);
  });

  it("rojo con deuda → reprogramación", () => {
    const e: EntradaMype = { ...base, ventasMensuales: 2000, cuotaActual: 600 };
    const { recomendacion } = recomendar(e, "rojo", S);
    expect(recomendacion.nivelGlobal).toBe("rojo");
    expect(recomendacion.tipo).toBe("reprogramacion");
    expect(recomendacion.monto).toBe(0);
  });
});

describe("validación de entradas (Zod)", () => {
  it("rechaza montos negativos", () => {
    expect(entradaMypeSchema.safeParse({ ...base, ventasMensuales: -1 }).success).toBe(false);
    expect(entradaMypeSchema.safeParse({ ...base, cajaDisponible: -50 }).success).toBe(false);
  });
  it("rechaza costos variables mayores que 1", () => {
    expect(entradaMypeSchema.safeParse({ ...base, costosVariablesPct: 1.2 }).success).toBe(false);
  });
  it("rechaza un sector desconocido", () => {
    expect(entradaMypeSchema.safeParse({ ...base, sector: "minería" }).success).toBe(false);
  });
  it("acepta una entrada válida", () => {
    expect(entradaMypeSchema.safeParse(base).success).toBe(true);
  });
});
