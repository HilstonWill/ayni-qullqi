// OpenAPI 3.1 del contrato /api/v1 (demo). Importes como cadenas decimales "1234.50".
import { METHODOLOGY_VERSION, NIVELES, PERIODOS, RIESGOS, SECTORES } from "@ayni/financial-engine";

const importe = { type: "string", pattern: "^-?\\d+\\.\\d{2}$", example: "1900.00" };
const ref = (n: string) => ({ $ref: `#/components/schemas/${n}` });
const exito = (data: object, ejemplo?: unknown) => ({
  description: "OK",
  content: {
    "application/json": {
      schema: { allOf: [ref("Exito"), { type: "object", properties: { data } }] },
      ...(ejemplo !== undefined ? { example: { success: true, data: ejemplo, meta: { demo: true, methodologyVersion: METHODOLOGY_VERSION } } } : {}),
    },
  },
});
const err = (desc: string, code: string) => ({
  description: desc,
  content: { "application/json": { schema: ref("Error"), example: { success: false, error: { code, message: desc, details: [] } } } },
});
const E = {
  400: err("JSON mal formado", "BAD_REQUEST"),
  401: err("Sesión inválida o expirada", "UNAUTHORIZED"),
  404: err("Recurso no encontrado", "NOT_FOUND"),
  409: err("Conflicto con el estado de la sesión", "CONFLICT"),
  422: err("Datos inválidos", "VALIDATION_ERROR"),
  429: err("Demasiadas solicitudes", "RATE_LIMITED"),
  500: err("Error interno", "INTERNAL_ERROR"),
};
const q = (name: string, schema: object, description?: string) => ({ name, in: "query", required: false, schema, description });
const periodo = q("periodo", { type: "string", enum: [...PERIODOS], default: "2027-01" }, "Período de la alerta ficticia");
const idCliente = { name: "id", in: "path", required: true, schema: { type: "string", pattern: "^C\\d{3}$", example: "C001" } };
const token = { name: "X-Session-Token", in: "header", required: false, schema: { type: "string" }, description: "Token opaco de sesión demo (opcional en GET)" };
const tokenReq = { ...token, required: true, description: "Token opaco de sesión demo (obligatorio)" };
const solicitudFixture = {
  required: true,
  content: {
    "application/json": {
      schema: ref("SolicitudFixture"),
      example: { clienteId: "C001", riesgo: "el_nino", periodo: "2027-01", ajustes: { severo: { diasInterrupcion: 5 } } },
    },
  },
};

export const openapi = {
  openapi: "3.1.0",
  info: {
    title: "Qullqi Masi API (DEMO)",
    version: METHODOLOGY_VERSION,
    description:
      "API de demostración. Solo datos ficticios: los POST financieros aceptan identificadores de fixtures y parámetros demo, nunca datos personales ni texto libre. Los cálculos con datos reales ocurren en el navegador. No otorga créditos ni contrata seguros. Importes: cadenas decimales con dos posiciones; porcentajes internos como fracciones 0–1 salvo los campos *Pct (puntos porcentuales). Fechas ISO 8601 en UTC.",
  },
  servers: [{ url: "/api/v1" }],
  tags: [{ name: "Sistema" }, { name: "Referencia" }, { name: "Cartera" }, { name: "Sesión" }, { name: "Financiero" }],
  paths: {
    "/health": { get: { tags: ["Sistema"], summary: "Estado del servicio (sin dependencias externas)", responses: { 200: exito({ type: "object" }, { status: "ok", time: "2026-12-11T15:00:00.000Z", uptimeSeconds: 42 }) } } },
    "/openapi.json": { get: { tags: ["Sistema"], summary: "Este documento", responses: { 200: { description: "OpenAPI 3.1" } } } },
    "/docs": { get: { tags: ["Sistema"], summary: "Documentación HTML", responses: { 200: { description: "HTML" } } } },
    "/assumptions": { get: { tags: ["Referencia"], summary: "Supuestos de la metodología (editables en el navegador)", responses: { 200: exito(ref("Supuestos")), 429: E[429] } } },
    "/alerts": {
      get: {
        tags: ["Referencia"],
        summary: "Alertas ficticias por distrito (UBIGEO)",
        parameters: [periodo, q("provincia", { type: "string" }), q("nivel", { type: "string", enum: [...NIVELES] }, "Requiere periodo")],
        responses: { 200: exito({ type: "array", items: ref("Alerta") }), 422: E[422], 429: E[429] },
      },
    },
    "/portfolio": {
      get: {
        tags: ["Cartera"],
        summary: "Cartera ficticia evaluada (36 clientes). Usa la sesión si se envía; si no, el seed.",
        parameters: [token, periodo, q("distrito", { type: "string" }), q("provincia", { type: "string" }), q("sector", { type: "string", enum: [...SECTORES] }), q("nivel", { type: "string", enum: [...NIVELES] }, "Nivel de alerta del distrito")],
        responses: { 200: exito({ type: "array", items: ref("ResumenCliente") }), 401: E[401], 422: E[422], 429: E[429] },
      },
    },
    "/portfolio/{id}": {
      get: {
        tags: ["Cartera"],
        summary: "Detalle de un cliente ficticio con diagnóstico, 3 escenarios y recomendación",
        parameters: [idCliente, token, periodo],
        responses: { 200: exito({ type: "object" }), 401: E[401], 404: E[404], 422: E[422] },
      },
    },
    "/portfolio/{id}/preapproval": {
      post: {
        tags: ["Cartera"],
        summary: "Preaprobación SIMULADA (bloqueada si el severo es deficitario o faltan datos)",
        parameters: [idCliente, tokenReq, periodo],
        requestBody: { required: false, content: { "application/json": { schema: { type: "object", additionalProperties: false } } } },
        responses: {
          201: exito({ type: "object" }, { id: "C001", decision: { tipo: "preaprobado", monto: "1900.00", fecha: "2026-12-11T15:00:00.000Z" }, aviso: "Preaprobación SIMULADA." }),
          401: E[401],
          404: E[404],
          409: E[409],
          422: E[422],
          429: E[429],
        },
      },
    },
    "/portfolio/{id}/reschedule": {
      post: {
        tags: ["Cartera"],
        summary: "Reprogramación SIMULADA",
        parameters: [idCliente, tokenReq],
        requestBody: { required: false, content: { "application/json": { schema: { type: "object", additionalProperties: false } } } },
        responses: { 201: exito({ type: "object" }), 401: E[401], 404: E[404], 409: E[409], 422: E[422], 429: E[429] },
      },
    },
    "/buyers": {
      get: {
        tags: ["Referencia"],
        summary: "Compradores ficticios",
        parameters: [q("sector", { type: "string", enum: [...SECTORES] }), q("provincia", { type: "string" })],
        responses: { 200: exito({ type: "array", items: { type: "object" } }), 422: E[422] },
      },
    },
    "/state/indicators": {
      get: {
        tags: ["Cartera"],
        summary: "Indicadores del Estado derivados de la misma cartera ficticia",
        parameters: [token, periodo],
        responses: { 200: exito(ref("IndicadoresEstado")), 401: E[401], 422: E[422] },
      },
    },
    "/financing/options": { get: { tags: ["Referencia"], summary: "Catálogo referencial de financiamiento (sin ofertas reales)", responses: { 200: exito({ type: "array", items: { type: "object" } }) } } },
    "/insurance/options": {
      get: {
        tags: ["Referencia"],
        summary: "Catálogo orientativo de seguros",
        parameters: [q("riesgo", { type: "string", enum: [...RIESGOS] }), q("sector", { type: "string", enum: [...SECTORES] })],
        responses: { 200: exito({ type: "array", items: { type: "object" } }), 422: E[422] },
      },
    },
    "/sources": { get: { tags: ["Referencia"], summary: "Fuentes y su estado de verificación", responses: { 200: exito({ type: "array", items: { type: "object" } }) } } },
    "/demo/session": {
      post: {
        tags: ["Sesión"],
        summary: "Crea una sesión demo efímera (en memoria, con TTL)",
        responses: { 201: exito({ type: "object" }, { token: "q1w2e3…", expiresAt: "2026-12-11T17:00:00.000Z" }), 429: E[429] },
      },
    },
    "/demo/reset": {
      post: { tags: ["Sesión"], summary: "Borra las decisiones simuladas de la sesión", parameters: [tokenReq], responses: { 200: exito({ type: "object" }, { reset: true }), 401: E[401], 422: E[422] } },
    },
    "/financial/diagnostic": {
      post: { tags: ["Financiero"], summary: "Diagnóstico de un cliente ficticio", requestBody: solicitudFixture, responses: { 200: exito({ type: "object" }), 400: E[400], 404: E[404], 422: E[422], 429: E[429] } },
    },
    "/financial/stress-test": {
      post: { tags: ["Financiero"], summary: "Prueba de estrés (normal, moderado, severo) de un cliente ficticio", requestBody: solicitudFixture, responses: { 200: exito({ type: "object" }), 400: E[400], 404: E[404], 422: E[422], 429: E[429] } },
    },
    "/financial/recommendations": {
      post: { tags: ["Financiero"], summary: "Ruta de financiamiento y reglas de recomendación", requestBody: solicitudFixture, responses: { 200: exito({ type: "object" }), 400: E[400], 404: E[404], 422: E[422], 429: E[429] } },
    },
    "/financial/credit-simulation": {
      post: {
        tags: ["Financiero"],
        summary: "Simulador de crédito (sistema francés, gracia total con intereses capitalizados)",
        requestBody: {
          required: true,
          content: { "application/json": { schema: ref("SolicitudCredito"), example: { monto: 2000, tea: 0.3, plazoMeses: 12, graciaMeses: 2 } } },
        },
        responses: { 200: exito(ref("SimulacionCredito")), 400: E[400], 422: E[422], 429: E[429] },
      },
    },
  },
  components: {
    schemas: {
      Exito: {
        type: "object",
        required: ["success", "data", "meta"],
        properties: {
          success: { const: true },
          data: {},
          meta: { type: "object", properties: { demo: { type: "boolean" }, methodologyVersion: { type: "string" } }, additionalProperties: true },
        },
      },
      Error: {
        type: "object",
        required: ["success", "error"],
        properties: {
          success: { const: false },
          error: {
            type: "object",
            required: ["code", "message", "details"],
            properties: {
              code: { enum: ["VALIDATION_ERROR", "BAD_REQUEST", "UNAUTHORIZED", "NOT_FOUND", "CONFLICT", "RATE_LIMITED", "INTERNAL_ERROR"] },
              message: { type: "string" },
              details: { type: "array", items: { type: "object", properties: { path: { type: "string" }, message: { type: "string" } } } },
            },
          },
        },
      },
      SolicitudFixture: {
        type: "object",
        additionalProperties: false,
        required: ["clienteId"],
        properties: {
          clienteId: { type: "string", pattern: "^C\\d{3}$" },
          riesgo: { type: "string", enum: [...RIESGOS] },
          periodo: { type: "string", enum: [...PERIODOS] },
          ajustes: {
            type: "object",
            additionalProperties: false,
            properties: Object.fromEntries(["normal", "moderado", "severo"].map((k) => [k, ref("AjustesEscenario")])),
          },
        },
      },
      AjustesEscenario: {
        type: "object",
        additionalProperties: false,
        properties: {
          caidaVentas: { type: "number", minimum: 0, maximum: 1 },
          alzaCostos: { type: "number", minimum: 0, maximum: 5 },
          diasInterrupcion: { type: "number", minimum: 0, maximum: 30 },
          duracionMeses: { type: "integer", minimum: 1, maximum: 24 },
          perdidaExtraordinaria: { type: "number", minimum: 0 },
          mesPerdida: { type: "integer", minimum: 0, maximum: 24 },
        },
      },
      SolicitudCredito: {
        type: "object",
        additionalProperties: false,
        required: ["monto", "tea", "plazoMeses"],
        properties: {
          monto: { type: "number", exclusiveMinimum: 0 },
          tea: { type: "number", minimum: 0, maximum: 3, description: "Fracción: 0.30 = 30 %. No es TCEA." },
          plazoMeses: { type: "integer", minimum: 1, maximum: 120 },
          graciaMeses: { type: "integer", minimum: 0, default: 0, description: "Debe ser menor que el plazo" },
          comisiones: { type: "number", minimum: 0, default: 0 },
          seguros: { type: "number", minimum: 0, default: 0 },
        },
      },
      SimulacionCredito: {
        type: "object",
        properties: {
          monto: importe,
          tea: { type: "number" },
          tasaMensual: { type: "number" },
          plazoMeses: { type: "integer" },
          graciaMeses: { type: "integer" },
          principalEfectivo: importe,
          cuota: importe,
          totalPagado: importe,
          totalIntereses: importe,
          cronograma: {
            type: "array",
            items: {
              type: "object",
              properties: { mes: { type: "integer" }, saldoInicial: importe, interes: importe, amortizacion: importe, cuota: importe, saldoFinal: importe, enGracia: { type: "boolean" } },
            },
          },
        },
      },
      Alerta: {
        type: "object",
        properties: {
          ubigeo: { type: "string" },
          distrito: { type: "string" },
          provincia: { type: "string" },
          riesgo: { type: "string", enum: [...RIESGOS] },
          niveles: { type: "object", additionalProperties: { type: "string", enum: [...NIVELES] } },
          fuente: { type: "string" },
          esDemo: { const: true },
        },
      },
      ResumenCliente: {
        type: "object",
        properties: {
          id: { type: "string" },
          nombre: { type: "string", description: "Nombre evidentemente ficticio" },
          distrito: { type: "string" },
          sector: { type: "string", enum: [...SECTORES] },
          nivelAlerta: { type: "string", enum: [...NIVELES] },
          decisionFinanciamiento: { type: "string", enum: ["credito_sugerido", "evaluacion_adicional", "fortalecimiento", "no_recomendado", "datos_insuficientes"] },
          monto: { ...importe, nullable: true },
          preaprobable: { type: "boolean" },
          bloqueo: { type: ["string", "null"] },
          decisionSimulada: { type: ["object", "null"] },
        },
      },
      IndicadoresEstado: {
        type: "object",
        properties: {
          total: { type: "integer" },
          diagnosticadas: { type: "integer" },
          enRiesgo: { type: "integer" },
          conDeficitSevero: { type: "integer" },
          brechaAgregada: importe,
          respaldoSimulado: { type: "integer" },
          montoPreaprobado: importe,
          cobertura: { type: ["number", "null"], description: "Fracción 0–1" },
          coberturaDenominador: { type: "string" },
        },
      },
      Supuestos: { type: "object", description: "Ver packages/financial-engine/src/fixtures/assumptions.json" },
    },
  },
};

export const docsHtml = `<!doctype html><html lang="es"><head><meta charset="utf-8"><title>Qullqi Masi API (DEMO)</title>
<style>body{font-family:system-ui,sans-serif;max-width:880px;margin:2rem auto;padding:0 1rem;color:#1c2b22}code{background:#f6f1e7;padding:2px 4px;border-radius:4px}li{margin:.25rem 0}.m{display:inline-block;width:3.5rem;font-weight:700}</style></head>
<body><h1>Qullqi Masi API · DEMO</h1><p>Datos ficticios. No otorga créditos ni contrata seguros. Especificación completa: <a href="openapi.json">openapi.json</a> (OpenAPI 3.1).</p>
<ul>${Object.entries(openapi.paths)
  .flatMap(([p, ops]) => Object.entries(ops as Record<string, { summary: string }>).map(([m, o]) => `<li><span class="m">${m.toUpperCase()}</span><code>/api/v1${p}</code> — ${o.summary}</li>`))
  .join("")}</ul></body></html>`;
