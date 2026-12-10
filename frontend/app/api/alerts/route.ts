// Fachada /api/alerts dentro del frontend (sección 4). Si hay backend en Render, lo reenvía;
// si no, responde con data/alerts.json. En producción se conectaría a SENAMHI y ENFEN.
import { NextResponse, type NextRequest } from "next/server";
import alertas from "@/data/alerts.json";

export async function GET(req: NextRequest) {
  const mes = req.nextUrl.searchParams.get("mes");
  const api = (process.env.NEXT_PUBLIC_API_URL ?? "").replace(/\/$/, "");
  if (api) {
    try {
      const r = await fetch(`${api}/api/alerts${mes ? `?mes=${encodeURIComponent(mes)}` : ""}`, { cache: "no-store" });
      if (r.ok) return NextResponse.json(await r.json());
    } catch {
      /* respaldo local */
    }
  }
  if (mes === "nov" || mes === "dic" || mes === "ene") {
    return NextResponse.json({
      demo: true,
      mes,
      alertas: alertas.map((a) => ({ ubigeo: a.ubigeo, distrito: a.distrito, provincia: a.provincia, nivel: a[`nivel_${mes}`], fuente: a.fuente })),
    });
  }
  return NextResponse.json({ demo: true, alertas });
}
