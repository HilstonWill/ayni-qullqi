import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { almacenConConsentimiento } from "@/store/storage";

const raiz = join(__dirname, "..");
function archivos(dir: string): string[] {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? archivos(p) : /\.(ts|tsx)$/.test(n) ? [p] : [];
  });
}

describe("privacidad", () => {
  it("las vistas y stores de la MYPE no importan el cliente API", () => {
    const rutas = [...archivos(join(raiz, "app/mype")), ...archivos(join(raiz, "components/mype")), ...archivos(join(raiz, "components/report")), join(raiz, "store/mype.ts"), join(raiz, "lib/hooks.ts")];
    for (const f of rutas) expect(readFileSync(f, "utf8"), f).not.toMatch(/lib\/api|fetch\(/);
  });

  it("los POST a la API solo envían identificadores de fixtures (sin cuerpo con datos)", () => {
    const usos = archivos(raiz)
      .filter((f) => !f.includes("node_modules") && !f.includes(".next") && !f.includes("tests"))
      .flatMap((f) => [...readFileSync(f, "utf8").matchAll(/apiPost\(([^;]*?)\)/gs)].map((m) => m[1]!));
    expect(usos.length).toBeGreaterThan(0);
    for (const u of usos) expect(u).not.toMatch(/entrada|perfil|ventas|gastos|nombre|ruc/i);
  });

  it("sin consentimiento, el modo privado no persiste y borra lo guardado", () => {
    const mem = new Map<string, string>();
    (globalThis as { window?: unknown }).window = {
      localStorage: { getItem: (k: string) => mem.get(k) ?? null, setItem: (k: string, v: string) => void mem.set(k, v), removeItem: (k: string) => void mem.delete(k) },
    };
    const a = almacenConConsentimiento();
    a.setItem("k", JSON.stringify({ state: { persistirLocal: true, x: 1 } }));
    expect(mem.has("k")).toBe(true);
    a.setItem("k", JSON.stringify({ state: { persistirLocal: false, x: 1 } }));
    expect(mem.has("k")).toBe(false);
    delete (globalThis as { window?: unknown }).window;
  });

  it("no hay claves en variables NEXT_PUBLIC", () => {
    const env = readFileSync(join(raiz, ".env.example"), "utf8");
    const publicas = env.split("\n").filter((l) => l.startsWith("NEXT_PUBLIC_"));
    expect(publicas.every((l) => l.startsWith("NEXT_PUBLIC_API_URL="))).toBe(true);
  });
});
