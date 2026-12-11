import { describe, expect, it } from "vitest";
import { aCsv } from "@/lib/csv";

describe("aCsv", () => {
  it("incluye BOM, cabecera y escapa comillas, comas y saltos", () => {
    const s = aCsv([{ a: 'dijo "hola"', b: "x,y", c: "l1\nl2" }]);
    expect(s.startsWith("﻿")).toBe(true);
    expect(s).toContain("a,b,c");
    expect(s).toContain('"dijo ""hola"""');
    expect(s).toContain('"x,y"');
    expect(s).toContain('"l1\nl2"');
  });
  it("neutraliza fórmulas, pero no números negativos", () => {
    const s = aCsv([{ a: "=HYPERLINK(1)", b: "+1+1", c: "-25", d: "@x" }]);
    expect(s).toContain("'=HYPERLINK(1)");
    expect(s).toContain("'+1+1");
    expect(s).toContain(",-25,");
    expect(s).toContain("'@x");
  });
  it("respeta el orden de columnas y vacía null/undefined", () => {
    expect(aCsv([{ b: 1, a: null }], ["a", "b"]).split("\n")[1]).toBe(",1");
  });
});
