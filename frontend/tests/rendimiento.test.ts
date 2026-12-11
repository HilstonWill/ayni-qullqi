import { ALERTAS, CARTERA, SUPUESTOS_BASE, evaluar, evaluarCartera } from "@ayni/financial-engine";
import { describe, expect, it } from "vitest";
import { MYPE_DEMO } from "@/store/mype";

describe("rendimiento del recálculo local", () => {
  it("evaluar la MYPE tarda menos de 100 ms", () => {
    evaluar({ entrada: MYPE_DEMO.entrada, supuestos: SUPUESTOS_BASE });
    const t0 = performance.now();
    for (let i = 0; i < 20; i++) evaluar({ entrada: { ...MYPE_DEMO.entrada, ventasMensuales: 5000 + i }, riesgo: "el_nino", nivelAlerta: "rojo", supuestos: SUPUESTOS_BASE });
    expect((performance.now() - t0) / 20).toBeLessThan(100);
  });
  it("evaluar la cartera de 36 clientes tarda menos de 100 ms", () => {
    const t0 = performance.now();
    const r = evaluarCartera(CARTERA, "2027-01", SUPUESTOS_BASE, ALERTAS, {});
    expect(r).toHaveLength(36);
    expect(performance.now() - t0).toBeLessThan(100);
  });
});
