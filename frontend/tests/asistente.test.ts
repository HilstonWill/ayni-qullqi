import { describe, expect, it } from "vitest";
import { buscar, RESPUESTAS, sugerencias } from "@/lib/asistente";

const primera = (q: string) => buscar(q)[0]?.id;

describe("asistente Masi", () => {
  it("encuentra la respuesta por palabras clave, con o sin tildes", () => {
    expect(primera("¿Cuánto puedo pedir de préstamo?")).toBe("cuanto-pedir");
    expect(primera("que pasa si llega el nino")).toBe("problemas");
    expect(primera("que es la cuota segun temporada")).toBe("temporada");
    expect(primera("no se cuanto vendo")).toBe("no-se");
    expect(primera("mis datos se envian a internet?")).toBe("privacidad");
    expect(primera("que significa el color rojo")).toBe("color");
    expect(primera("como descargo el pdf")).toBe("carpeta");
    expect(primera("el mapa usa datos del senamhi?")).toBe("mapa");
  });

  it("no inventa: sin coincidencias devuelve vacío", () => {
    expect(buscar("receta de cuy al horno")).toEqual([]);
    expect(buscar("   ")).toEqual([]);
  });

  it("sugiere primero lo de la pantalla actual", () => {
    expect(sugerencias("/mype/calendario")[0]?.id).toBe("temporada");
    expect(sugerencias("/caja").map((r) => r.id)).toContain("entidad");
    expect(sugerencias("/")).toHaveLength(4);
  });

  it("ninguna respuesta promete créditos ni seguros reales, y el mapa aclara que es de demostración", () => {
    for (const r of RESPUESTAS) expect(r.texto).not.toMatch(/le aprobamos|le otorgamos|garantiza/i);
    expect(RESPUESTAS.find((r) => r.id === "mapa")?.texto).toMatch(/demostración/);
  });
});
