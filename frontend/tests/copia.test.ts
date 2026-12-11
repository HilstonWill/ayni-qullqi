import { describe, expect, it } from "vitest";
import { armarCopia, leerCopia } from "../lib/copia";
import { MYPE_DEMO } from "../store/mype";

describe("copia de datos del empresario", () => {
  it("ida y vuelta conserva los datos del negocio", () => {
    const r = leerCopia(armarCopia(MYPE_DEMO, new Date("2026-12-11")));
    expect(r.ok).toBe(true);
    if (r.ok) {
      expect(r.datos.entrada?.ventasMensuales).toBe(MYPE_DEMO.entrada.ventasMensuales);
      expect(r.datos.perfil?.montoPlan).toBe(10000);
      expect(r.datos.perfil?.mesesAlta).toEqual([4, 5, 6, 7, 8, 9]);
    }
  });

  it("no incluye preferencias del equipo ni el consentimiento", () => {
    const j = JSON.parse(armarCopia(MYPE_DEMO));
    expect(j.datos.persistirLocal).toBeUndefined();
    expect(j.datos.consentimiento).toBeUndefined();
  });

  it("rechaza archivos que no son una copia", () => {
    expect(leerCopia("hola").ok).toBe(false);
    expect(leerCopia(JSON.stringify({ formato: "otro", version: 1, datos: {} })).ok).toBe(false);
    expect(leerCopia(JSON.stringify({ formato: "qullqi-masi/datos-mype", version: 99, datos: {} })).ok).toBe(false);
  });
});
