import cors from "cors";
import express, { type NextFunction, type Request, type Response } from "express";
import alerts from "./data/alerts.json";
import assumptions from "./data/assumptions.json";
import buyers from "./data/buyers.json";
import portfolio from "./data/portfolio.json";
import sources from "./data/sources.json";
import { pruebaRequestSchema, recomendar, type EntradaMype, type Nivel, type Sector, type Supuestos } from "./engine";

export type Mes = "nov" | "dic" | "ene";
const MESES: Mes[] = ["nov", "dic", "ene"];

interface Alerta {
  ubigeo: string;
  distrito: string;
  provincia: string;
  nivel_nov: Nivel;
  nivel_dic: Nivel;
  nivel_ene: Nivel;
  fuente: string;
}

const ALERTAS = alerts as Alerta[];
const SUPUESTOS = assumptions as Supuestos;

function leerMes(q: unknown): Mes {
  return MESES.includes(q as Mes) ? (q as Mes) : "ene";
}

function nivelDe(ubigeo: string, mes: Mes): Nivel {
  const a = ALERTAS.find((x) => x.ubigeo === ubigeo);
  return a ? a[`nivel_${mes}`] : "verde";
}

/** Orígenes permitidos: lista separada por comas en ALLOWED_ORIGINS. Admite comodín "*.vercel.app". */
function corsOptions(): cors.CorsOptions {
  const raw = (process.env.ALLOWED_ORIGINS ?? "*").split(",").map((s) => s.trim()).filter(Boolean);
  if (raw.length === 0 || raw.includes("*")) return { origin: true };
  return {
    origin(origin, cb) {
      if (!origin) return cb(null, true);
      const ok = raw.some((p) => {
        if (p.startsWith("*.")) return new URL(origin).hostname.endsWith(p.slice(1));
        return p === origin;
      });
      cb(null, ok);
    },
  };
}

export function createApp() {
  const app = express();
  app.disable("x-powered-by");
  app.use(cors(corsOptions()));
  app.use(express.json({ limit: "100kb" }));

  app.get("/", (_req, res) => {
    res.json({
      servicio: "Ayni Qullqi API (DEMO)",
      aviso: "DATOS DE DEMOSTRACIÓN · No son decisiones crediticias reales.",
      endpoints: [
        "GET /health",
        "GET /api/alerts?mes=nov|dic|ene",
        "GET /api/assumptions",
        "GET /api/portfolio?mes=nov|dic|ene",
        "GET /api/buyers?sector=&provincia=",
        "GET /api/sources",
        "POST /api/stress",
      ],
    });
  });

  app.get("/health", (_req, res) => res.json({ ok: true, ts: new Date().toISOString() }));

  // Simula la integración con SENAMHI / ENFEN: nivel de alerta por distrito.
  app.get("/api/alerts", (req, res) => {
    const mes = req.query.mes ? leerMes(req.query.mes) : null;
    if (!mes) return res.json({ demo: true, alertas: ALERTAS });
    res.json({
      demo: true,
      mes,
      alertas: ALERTAS.map((a) => ({ ubigeo: a.ubigeo, distrito: a.distrito, provincia: a.provincia, nivel: a[`nivel_${mes}`], fuente: a.fuente })),
    });
  });

  app.get("/api/assumptions", (_req, res) => res.json({ demo: true, supuestos: SUPUESTOS }));

  // Simula el core de la Caja: cartera ficticia con la prueba de estrés ya calculada.
  app.get("/api/portfolio", (req, res) => {
    const mes = leerMes(req.query.mes);
    const clientes = (portfolio as Array<EntradaMype & { id: string; ubigeo: string }>).map((c) => {
      const nivelDistrito = nivelDe(c.ubigeo, mes);
      const { recomendacion } = recomendar(c, nivelDistrito, SUPUESTOS);
      return { ...c, nivelDistrito, recomendacion };
    });
    res.json({ demo: true, mes, clientes });
  });

  app.get("/api/buyers", (req, res) => {
    const sector = req.query.sector as Sector | undefined;
    const provincia = req.query.provincia as string | undefined;
    const lista = buyers.filter(
      (b) =>
        (!sector || b.sectores.includes(sector)) &&
        (!provincia || b.provincias.includes(provincia) || b.provincias.includes("Todas")),
    );
    res.json({ demo: true, compradores: lista });
  });

  app.get("/api/sources", (_req, res) => res.json({ fuentes: sources }));

  // Motor de prueba de estrés como servicio (para integrarlo con el core de la Caja).
  app.post("/api/stress", (req, res) => {
    const parsed = pruebaRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: "Datos inválidos", detalles: parsed.error.flatten() });
    }
    const { entrada, nivelDistrito, supuestos } = parsed.data;
    const resultado = recomendar(entrada as EntradaMype, nivelDistrito, (supuestos as Supuestos) ?? SUPUESTOS);
    res.json({ demo: true, ...resultado });
  });

  app.use((_req, res) => res.status(404).json({ error: "No encontrado" }));

  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error(err);
    res.status(500).json({ error: "Error interno" });
  });

  return app;
}
