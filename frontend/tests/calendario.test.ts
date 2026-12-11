import { describe, expect, it } from "vitest";
import { calcularCalendario, compararPlanes, GOLPE_EL_NINO, textoMesesAlta } from "../lib/calendario";

const base = { ventasNormal: 5000, costosVariablesPct: 0.4, costosFijos: 800, cuotaActual: 300, cuotaNueva: 0 };

describe("calendario de pagos", () => {
  it("sin temporada declarada usa el mes normal todo el año", () => {
    const r = calcularCalendario({ ...base, mesesAlta: [], ventasAlta: null, ventasBaja: null });
    expect(r.meses.every((m) => m.ventas === 5000 && m.flujo === 1900)).toBe(true);
    expect(r.mesesDeficit).toEqual([]);
    expect(r.ahorroPorMesAlto).toBeNull();
  });

  it("marca en rojo los meses bajos que no alcanzan y calcula el ahorro", () => {
    // baja: 1500*0.6 - 800 - 300 - 200 = -400 ; alta: 8000*0.6 - 1300 = 3500
    const r = calcularCalendario({ ...base, cuotaNueva: 200, mesesAlta: [4, 5, 6, 7, 8, 9], ventasAlta: 8000, ventasBaja: 1500 });
    expect(r.mesesDeficit).toEqual([1, 2, 3, 10, 11, 12]);
    expect(r.faltante).toBe(2400);
    expect(r.ahorroPorMesAlto).toBe(400);
    expect(r.alcanzaConAhorro).toBe(true);
  });

  it("describe los meses en palabras, también si cruzan el año", () => {
    expect(textoMesesAlta([4, 5, 6, 7, 8, 9])).toBe("abril a setiembre");
    expect(textoMesesAlta([12, 1, 2])).toBe("diciembre a febrero");
    expect(textoMesesAlta([3, 7, 8])).toBe("marzo y julio a agosto");
    expect(textoMesesAlta([])).toBe("");
    expect(textoMesesAlta([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12])).toBe("todo el año");
  });
});

describe("cuota fija frente a cuota por temporada (caso del taller de telares)", () => {
  const r = compararPlanes({
    mesesAlta: [4, 5, 6, 7, 8, 9],
    ventasAlta: 12500,
    ventasBaja: 5000,
    costosVariablesPct: 0.65,
    costosFijos: 1700,
    cuotaActual: 0,
    ahorros: 2000,
    monto: 10000,
    tea: 0.3,
    cuotaBaja: 550,
    golpe: GOLPE_EL_NINO,
  });
  it("empieza en octubre y la cuota fija es S/ 958", () => {
    expect(r.meses[0]).toBe(10);
    expect(r.cuotaFija).toBe(958);
  });
  it("con cuota fija queda en rojo desde diciembre y llega a −S/ 6,457 en marzo", () => {
    expect(r.fija.primerRojo).toBe(12);
    expect(r.fija.mesMinimo).toBe(3);
    expect(Math.round(r.fija.minimo)).toBe(-6457);
  });
  it("por temporada: S/ 0 en El Niño, S/ 1,832 en temporada alta y el peor saldo baja a −S/ 1,810 (las notas dicen −1,811 por redondeo)", () => {
    expect(r.cuotaAlta).toBe(1832);
    expect(r.temporada!.cuotas.slice(2, 6)).toEqual([0, 0, 0, 0]);
    expect(Math.round(r.temporada!.minimo)).toBe(-1810);
    expect(r.pierdeSinDeuda).toBe(true);
  });
});
