import { describe, expect, it } from "vitest";
import { calcularCalendario, textoMesesAlta } from "../lib/calendario";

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
