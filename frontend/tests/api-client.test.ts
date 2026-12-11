import { afterEach, beforeAll, describe, expect, it, vi } from "vitest";
import { z } from "zod";

type Mod = typeof import("@/lib/api/client");
let api: Mod;

beforeAll(async () => {
  process.env.NEXT_PUBLIC_API_URL = "http://api.test/api/v1/";
  api = await import("@/lib/api/client");
});
afterEach(() => vi.unstubAllGlobals());

const sobre = (data: unknown) => ({ success: true, data, meta: { demo: true, methodologyVersion: "2.0.0" } });
const resp = (status: number, cuerpo: unknown) => new Response(JSON.stringify(cuerpo), { status, headers: { "Content-Type": "application/json" } });

describe("cliente API", () => {
  it("normaliza la URL base y omite credenciales", async () => {
    const f = vi.fn(async () => resp(200, sobre({ ok: 1 })));
    vi.stubGlobal("fetch", f);
    const r = await api.apiGet("/health", z.object({ ok: z.number() }));
    expect(r.data.ok).toBe(1);
    const [url, init] = f.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("http://api.test/api/v1/health");
    expect(init.credentials).toBe("omit");
  });

  it("reintenta GET ante error 5xx y luego responde", async () => {
    const f = vi.fn().mockResolvedValueOnce(resp(503, { success: false, error: { code: "X", message: "caído", details: [] } })).mockResolvedValueOnce(resp(200, sobre(1)));
    vi.stubGlobal("fetch", f);
    const r = await api.apiGet("/x", z.number(), { reintentos: 2 });
    expect(r.data).toBe(1);
    expect(f).toHaveBeenCalledTimes(2);
  });

  it("no reintenta errores 4xx y expone el código", async () => {
    const f = vi.fn(async () => resp(409, { success: false, error: { code: "CONFLICT", message: "ya existe", details: [] } }));
    vi.stubGlobal("fetch", f);
    await expect(api.apiGet("/x", z.number(), { reintentos: 2 })).rejects.toMatchObject({ status: 409, code: "CONFLICT" });
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("no reintenta POST", async () => {
    const f = vi.fn(async () => {
      throw new TypeError("network");
    });
    vi.stubGlobal("fetch", f);
    await expect(api.apiPost("/portfolio/C001/preapprove", z.unknown(), {})).rejects.toBeTruthy();
    expect(f).toHaveBeenCalledTimes(1);
  });

  it("rechaza respuestas que no cumplen el contrato", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => resp(200, sobre({ ok: "no" }))));
    await expect(api.apiGet("/x", z.object({ ok: z.number() }), { reintentos: 0 })).rejects.toMatchObject({ code: "RESPUESTA_INVALIDA" });
  });

  it("aplica timeout con AbortController", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn((_u: string, init: RequestInit) => new Promise((_r, rej) => init.signal?.addEventListener("abort", () => rej(new DOMException("abort", "AbortError"))))),
    );
    await expect(api.apiGet("/lento", z.unknown(), { timeoutMs: 30, reintentos: 0 })).rejects.toBeTruthy();
  });
});
