import { describe, expect, it } from "vitest";
import {
  CARTERA,
  SECTORES,
  SUPUESTOS_BASE as S,
  calcularEscenario,
  calcularEscenarios,
  calcularTope,
  cuotaConGracia,
  cuotaFrancesa,
  creditoSchema,
  diagnosticar,
  entradaMypeSchema,
  evaluar,
  importe,
  montoMaximo,
  principalEfectivo,
  simularCredito,
  supuestosSchema,
  tasaMensual,
  type EntradaCompleta,
} from "../src";

const base: EntradaCompleta = {
  sector: "alpaca_fibra",
  ventasMensuales: 5000,
  costosVariablesPct: 0.4,
  costosFijosMensuales: 800,
  cuotaActual: 300,
  cajaDisponible: 4000,
  ultimoCreditoMonto: 6000,
};

describe("supuestos", () => {
  it("el JSON de supuestos cumple su esquema", () => {
    expect(supuestosSchema.safeParse(S).success).toBe(true);
  });
});

describe("crédito (sistema francés)", () => {
  it("coincide con el cálculo a mano: P = 2,000, TEA 30 %, n = 10", () => {
    // i = 1.30^(1/12) − 1 = 0.0221044506; cuota = 2000 × i / (1 − (1+i)^−10) = 225.1117
    const i = tasaMensual(0.3);
    expect(i).toBeCloseTo(0.0221044506, 9);
    expect(cuotaFrancesa(2000, 10, i)).toBeCloseTo(225.1117, 3);
  });

  it("con tasa cero reparte el capital en partes iguales", () => {
    expect(cuotaFrancesa(1200, 12, 0)).toBe(100);
    const sim = simularCredito({ monto: 1000, tea: 0, plazoMeses: 3 });
    expect(sim.cuota).toBe(333.33);
    expect(sim.cronograma[2]!.cuota).toBe(333.34); // última cuota ajustada por redondeo
    expect(sim.totalIntereses).toBe(0);
  });

  it("la gracia total capitaliza intereses: Pef = P × (1+i)^g y cuota sobre n = plazo − g", () => {
    const i = tasaMensual(0.3);
    const pef = principalEfectivo(2000, 2, i);
    expect(pef).toBeCloseTo(2000 * Math.pow(1 + i, 2), 8);
    expect(cuotaConGracia(2000, 12, 2, i)).toBeCloseTo(cuotaFrancesa(pef, 10, i), 8);
    expect(cuotaConGracia(2000, 12, 2, i)).toBeGreaterThan(cuotaFrancesa(2000, 12, i));
  });

  it("el cronograma termina en saldo cero y separa comisiones y seguros", () => {
    const sim = simularCredito({ monto: 2000, tea: 0.3, plazoMeses: 12, graciaMeses: 2, comisiones: 10, seguros: 5 });
    expect(sim.cronograma).toHaveLength(12);
    expect(sim.cronograma[0]!.enGracia).toBe(true);
    expect(sim.cronograma[0]!.cuota).toBe(0);
    expect(sim.cronograma[11]!.saldoFinal).toBe(0);
    const cuotas = sim.cronograma.reduce((a, f) => a + f.cuota, 0);
    expect(sim.totalPagado).toBeCloseTo(cuotas + 15, 2);
    expect(sim.totalIntereses).toBeCloseTo(cuotas - 2000, 2);
  });

  it("montoMaximo es la inversa de cuotaConGracia", () => {
    const i = tasaMensual(0.3);
    const p = montoMaximo(230, 12, 2, i);
    expect(cuotaConGracia(p, 12, 2, i)).toBeCloseTo(230, 8);
  });

  it("rechaza gracia ≥ plazo y plazo no positivo", () => {
    expect(creditoSchema.safeParse({ monto: 1000, tea: 0.3, plazoMeses: 6, graciaMeses: 6 }).success).toBe(false);
    expect(creditoSchema.safeParse({ monto: 1000, tea: 0.3, plazoMeses: 0 }).success).toBe(false);
  });
});

describe("prueba de estrés", () => {
  it("aplica las fórmulas base (severo, alpaca)", () => {
    const sev = calcularEscenario(base, "severo", "el_nino", S);
    // ventas 5000 × 0.6 = 3000; CV 3000 × 0.4 × 1.2 = 1440; margen 3000 − 1440 − 800 = 760; flujo 460
    expect(sev.ventas).toBeCloseTo(3000, 8);
    expect(sev.costosVariables).toBeCloseTo(1440, 8);
    expect(sev.margenOperativo).toBeCloseTo(760, 8);
    expect(sev.flujoLibre).toBeCloseTo(460, 8);
    expect(sev.capacidadNuevaCuota).toBeCloseTo(230, 8);
    expect(sev.autonomiaMeses).toBeNull();
    expect(sev.autonomiaEstado).toBe("no_se_agota");
  });

  it("severo nunca vende más que moderado, ni moderado más que normal (todos los sectores)", () => {
    for (const sector of SECTORES) {
      for (const v of [0, 1000, 5000, 25000]) {
        const esc = calcularEscenarios({ ...base, sector, ventasMensuales: v }, "el_nino", S);
        expect(esc.severo.ventas).toBeLessThanOrEqual(esc.moderado.ventas);
        expect(esc.moderado.ventas).toBeLessThanOrEqual(esc.normal.ventas);
      }
    }
  });

  it("cierre de 30 días: factor de operación 0 y ventas 0", () => {
    const r = calcularEscenario(base, "severo", "cierre_temporal", S, { diasInterrupcion: 30 });
    expect(r.factorOperacion).toBe(0);
    expect(r.ventas).toBe(0);
    expect(r.flujoLibre).toBeCloseTo(-1100, 8); // −800 fijos − 300 cuota
    expect(r.margenCajaPct).toBeNull();
    expect(r.ratioServicioDeudaPct).toBeNull();
  });

  it("la caída se aplica sobre los días operativos (no duplica el cierre)", () => {
    const r = calcularEscenario(base, "severo", "caida_ventas", S, { caidaVentas: 0.5, diasInterrupcion: 15 });
    expect(r.ventas).toBeCloseTo(5000 * 0.5 * 0.5, 8);
  });

  it("los costos variables ajustados no se limitan al 100 %", () => {
    const r = calcularEscenario({ ...base, costosVariablesPct: 0.9 }, "severo", "incremento_costos", S, { alzaCostos: 0.5 });
    expect(r.costosVariables).toBeGreaterThan(r.ventas);
  });

  it("la pérdida extraordinaria se aplica una sola vez", () => {
    const sin = calcularEscenario(base, "normal", "el_nino", S);
    const con = calcularEscenario(base, "normal", "el_nino", S, { perdidaExtraordinaria: 1000, mesPerdida: 0 });
    const ultimo = (r: typeof sin) => r.proyeccion[r.proyeccion.length - 1]!.saldo;
    expect(ultimo(sin) - ultimo(con)).toBeCloseTo(1000, 8);
    expect(con.proyeccion[0]!.saldo).toBeCloseTo(3000, 8);
  });

  it("brecha = −menor saldo, incluido el saldo inmediatamente posterior a la pérdida", () => {
    const r = calcularEscenario({ ...base, cajaDisponible: 500 }, "normal", "el_nino", S, { perdidaExtraordinaria: 2000, mesPerdida: 0 });
    expect(r.saldoInicialTrasPerdida).toBeCloseTo(-1500, 8);
    expect(r.brecha).toBeCloseTo(1500, 8);
    expect(r.primerMesAgotamiento).toBe(0);
    expect(r.nivel).toBe("ambar"); // flujo positivo, pero la pérdida deja la caja negativa
  });

  it("autonomía bajo escenario = caja / |flujo| cuando el flujo es negativo", () => {
    const r = calcularEscenario({ ...base, costosFijosMensuales: 3000 }, "severo", "el_nino", S);
    expect(r.flujoLibre).toBeLessThan(0);
    expect(r.autonomiaMeses).toBeCloseTo(4000 / Math.abs(r.flujoLibre), 8);
    expect(r.autonomiaEstado).toBe("se_agota");
  });

  it("no suma el fondo de emergencia dos veces", () => {
    const incluido = calcularEscenario({ ...base, fondoEmergencia: 1000 }, "normal", "el_nino", S);
    const separado = calcularEscenario({ ...base, fondoEmergencia: 1000, fondoEmergenciaSeparado: true }, "normal", "el_nino", S);
    expect(incluido.proyeccion[0]!.saldo).toBe(4000);
    expect(separado.proyeccion[0]!.saldo).toBe(5000);
  });
});

describe("diagnóstico", () => {
  it("datos incompletos → estado incompleto, nunca verde", () => {
    const d = diagnosticar({ ...base, ventasMensuales: null }, S);
    expect(d.estado).toBe("incompleto");
    expect(d.nivel).toBeNull();
    expect(d.faltantes).toEqual(["ventasMensuales"]);
  });

  it("deuda cero → cobertura 'sin_deuda' (no infinito)", () => {
    const d = diagnosticar({ ...base, cuotaActual: 0 }, S);
    expect(d.indicadores!.coberturaDeuda).toBeNull();
    expect(d.indicadores!.coberturaEstado).toBe("sin_deuda");
  });

  it("ventas cero → porcentajes null", () => {
    const d = diagnosticar({ ...base, ventasMensuales: 0 }, S);
    expect(d.indicadores!.margenCajaPct).toBeNull();
    expect(d.indicadores!.ratioServicioDeudaPct).toBeNull();
    expect(d.nivel).toBe("rojo");
  });

  it("déficit actual → rojo; buena posición → verde; la informalidad no penaliza", () => {
    expect(diagnosticar({ ...base, costosFijosMensuales: 3000 }, S).nivel).toBe("rojo");
    expect(diagnosticar({ ...base, formalizacion: "informal" }, S).nivel).toBe("verde");
  });

  it("reserva insuficiente o registros ausentes → ámbar", () => {
    expect(diagnosticar({ ...base, cajaDisponible: 500 }, S).nivel).toBe("ambar");
    expect(diagnosticar({ ...base, registraVentas: false }, S).nivel).toBe("ambar");
  });

  it("patrimonio parcial si faltan partidas", () => {
    const d = diagnosticar({ ...base, inventario: 2000 }, S);
    expect(d.indicadores!.patrimonioEstimado).toBe(6000);
    expect(d.indicadores!.patrimonioParcial).toBe(true);
  });
});

describe("recomendación de financiamiento", () => {
  it("caso favorable: crédito sugerido con tope, gracia y verificaciones", () => {
    const r = evaluar({ entrada: base, nivelAlerta: "rojo", supuestos: S }).financiamiento;
    expect(r.decision).toBe("credito_sugerido");
    expect(r.preaprobable).toBe(true);
    expect(r.graciaMeses).toBe(2);
    expect(r.monto! % 100).toBe(0);
    expect(r.monto!).toBeLessThanOrEqual(r.tope!);
    expect(r.cuota!).toBeLessThanOrEqual(r.cuotaObjetivo + 0.005);
    expect(r.verificaciones.every((v) => v.ok)).toBe(true);
    expect(r.monto).toBe(1900);
  });

  it("flujo severo negativo bloquea el crédito aunque el moderado sea positivo", () => {
    const e = { ...base, costosFijosMensuales: 1500 };
    const ev = evaluar({ entrada: e, supuestos: S });
    expect(ev.escenarios!.moderado.flujoLibre).toBeGreaterThan(0);
    expect(ev.escenarios!.severo.flujoLibre).toBeLessThan(0);
    expect(ev.financiamiento.decision).toBe("no_recomendado");
    expect(ev.financiamiento.preaprobable).toBe(false);
    expect(ev.financiamiento.monto).toBeNull();
    expect(ev.financiamiento.alternativa).toBe("reprogramacion");
  });

  it("tope = min(50 % del último crédito, S/ 10,000)", () => {
    expect(calcularTope({ ...base, ultimoCreditoMonto: 60000 }, S)).toBe(20000);
    expect(calcularTope({ ...base, ultimoCreditoMonto: 6000 }, S)).toBe(3000);
    const r = evaluar({ entrada: { ...base, ventasMensuales: 100000, ultimoCreditoMonto: 60000 }, supuestos: S }).financiamiento;
    expect(r.monto).toBe(20000);
  });

  it("sin historial: evaluación adicional, sin inventar monto", () => {
    const r = evaluar({ entrada: { ...base, ultimoCreditoMonto: 0 }, supuestos: S }).financiamiento;
    expect(r.decision).toBe("evaluacion_adicional");
    expect(r.monto).toBeNull();
    expect(r.preaprobable).toBe(false);
  });

  it("datos incompletos: no hay recomendación de crédito", () => {
    const r = evaluar({ entrada: { ...base, cajaDisponible: null }, supuestos: S });
    expect(r.financiamiento.decision).toBe("datos_insuficientes");
    expect(r.escenarios).toBeNull();
  });

  it("en la cartera ficticia, ningún cliente con severo negativo es preaprobable", () => {
    for (const c of CARTERA) {
      const ev = evaluar({ entrada: c, riesgo: c.riesgoPrincipal, supuestos: S });
      if (ev.escenarios!.severo.flujoLibre < 0) expect(ev.financiamiento.preaprobable).toBe(false);
      if (ev.financiamiento.monto !== null) expect(ev.financiamiento.monto).toBeLessThanOrEqual(20000);
    }
  });

  it("las reglas cubren déficit, inseguridad y formalización", () => {
    const ev = evaluar({ entrada: { ...base, costosFijosMensuales: 3000, formalizacion: "informal" }, riesgo: "extorsion", supuestos: S });
    const ids = ev.reglas.map((r) => r.id);
    expect(ids).toEqual(expect.arrayContaining(["deficit", "inseguridad", "formalizacion"]));
    expect(ev.reglas[0]!.prioridad).toBe(1);
  });
});

describe("validación de entradas (Zod)", () => {
  it("rechaza negativos, NaN, Infinity y CV > 1", () => {
    const ok = { ...base };
    expect(entradaMypeSchema.safeParse(ok).success).toBe(true);
    expect(entradaMypeSchema.safeParse({ ...ok, ventasMensuales: -1 }).success).toBe(false);
    expect(entradaMypeSchema.safeParse({ ...ok, ventasMensuales: Number.NaN }).success).toBe(false);
    expect(entradaMypeSchema.safeParse({ ...ok, cajaDisponible: Number.POSITIVE_INFINITY }).success).toBe(false);
    expect(entradaMypeSchema.safeParse({ ...ok, costosVariablesPct: 1.2 }).success).toBe(false);
    expect(entradaMypeSchema.safeParse({ ...ok, campoExtra: 1 }).success).toBe(false);
  });

  it("acepta 'no sé' (null) sin convertirlo a cero", () => {
    const r = entradaMypeSchema.safeParse({ ...base, ventasMensuales: null });
    expect(r.success).toBe(true);
    expect(r.data!.ventasMensuales).toBeNull();
  });
});

describe("serialización", () => {
  it("importes como cadenas de dos decimales; no finitos → null", () => {
    expect(importe(1234.5)).toBe("1234.50");
    expect(importe(0.005)).toBe("0.01");
    expect(importe(Number.POSITIVE_INFINITY)).toBeNull();
    expect(importe(null)).toBeNull();
  });
});

import { ALERTAS, bloqueoPreaprobacion, evaluarCartera, indicadoresEstado } from "../src";

describe("cartera e indicadores del Estado", () => {
  it("36 clientes; los indicadores se derivan de la misma cartera", () => {
    const ev = evaluarCartera(CARTERA, "2027-01", S, ALERTAS);
    expect(ev).toHaveLength(36);
    const ind = indicadoresEstado(ev, "2027-01", ALERTAS);
    expect(ind.total).toBe(36);
    expect(ind.porDistrito.reduce((a, d) => a + d.mypes, 0)).toBe(36);
    expect(ind.respaldoSimulado).toBe(0);
    expect(ind.cobertura).toBe(0);
  });

  it("bloquea la preaprobación si el severo es deficitario", () => {
    const ev = evaluarCartera(CARTERA, "2027-01", S, ALERTAS);
    for (const c of ev) {
      if ((c.evaluacion.escenarios?.severo.flujoLibre ?? 0) < 0) expect(bloqueoPreaprobacion(c)).not.toBeNull();
    }
  });
});

describe("reglas por riesgo", () => {
  it("la sequía sugiere calcular el riego de emergencia; robo no lo hace", () => {
    const ids = (riesgo: "sequia" | "robo") => evaluar({ entrada: { ...base, sector: "agricola" }, riesgo, supuestos: S }).reglas.map((r) => r.id);
    expect(ids("sequia")).toContain("riego");
    expect(ids("robo")).not.toContain("riego");
  });
});
