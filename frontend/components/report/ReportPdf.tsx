// Informe PDF en lenguaje sencillo (@react-pdf/renderer). Se carga con import() dinámico solo al descargar.
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { meses, pct, soles } from "@/lib/engine/format";
import { ESCENARIOS, type EntradaMype, type Nivel, type ResultadoPrueba, type Supuestos } from "@/lib/engine/types";
import { ESCENARIO_LABEL, NIVEL_LABEL, SECTOR_LABEL, TIPO_LABEL } from "@/lib/labels";

// Helvetica (WinAnsi) no tiene algunos símbolos: los reemplazamos.
const tx = (s: string) => s.replace(/−/g, "-").replace(/≥/g, ">=").replace(/[⚠️✅ℹ️🔒📄]/gu, "");

const COLOR: Record<Nivel, string> = { verde: "#16A34A", ambar: "#D97706", rojo: "#DC2626" };

const st = StyleSheet.create({
  page: { padding: 36, fontSize: 10, fontFamily: "Helvetica", color: "#1c1917" },
  aviso: { backgroundColor: "#1c1917", color: "#fcd34d", padding: 6, fontSize: 8, textAlign: "center", marginBottom: 12 },
  titulo: { fontSize: 20, fontFamily: "Helvetica-Bold", color: "#1F7A4D" },
  sub: { fontSize: 10, color: "#57534e", marginBottom: 12 },
  h2: { fontSize: 12, fontFamily: "Helvetica-Bold", marginTop: 14, marginBottom: 6, color: "#C2562D" },
  fila: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: "#d6d3d1", paddingVertical: 3 },
  celdaL: { width: "55%", color: "#57534e" },
  celdaR: { width: "45%", textAlign: "right", fontFamily: "Helvetica-Bold" },
  tabla: { borderWidth: 0.5, borderColor: "#d6d3d1" },
  th: { flex: 1, padding: 4, fontFamily: "Helvetica-Bold", backgroundColor: "#F6F1E7", fontSize: 9 },
  td: { flex: 1, padding: 4, fontSize: 9 },
  caja: { borderWidth: 1, borderRadius: 4, padding: 10, marginTop: 4 },
  li: { marginBottom: 2, color: "#44403c" },
  pie: { position: "absolute", bottom: 24, left: 36, right: 36, fontSize: 7, color: "#78716c", textAlign: "center" },
});

export interface DatosInforme {
  nombre: string;
  distrito: string;
  provincia: string;
  nivelDistrito: Nivel;
  entrada: EntradaMype;
  resultado: ResultadoPrueba;
  supuestos: Supuestos;
  fecha: string;
}

export function ReportPdf({ d }: { d: DatosInforme }) {
  const { entrada: e, resultado: r } = d;
  const rec = r.recomendacion;
  const credito = rec.tipo === "credito" ? rec : rec.creditoAlternativo;
  return (
    <Document title={`Informe Ayni Qullqi - ${d.nombre}`} author="Ayni Qullqi (demo)">
      <Page size="A4" style={st.page}>
        <Text style={st.aviso}>DATOS DE DEMOSTRACIÓN · No son decisiones crediticias reales · Preaprobación simulada</Text>
        <Text style={st.titulo}>Ayni Qullqi · Prueba de estrés El Niño</Text>
        <Text style={st.sub}>
          {tx(`${d.nombre} · ${d.distrito} (${d.provincia}) · Alerta del distrito: ${NIVEL_LABEL[d.nivelDistrito]} · ${d.fecha}`)}
        </Text>

        <Text style={st.h2}>1. Resultado en palabras sencillas</Text>
        <View style={[st.caja, { borderColor: COLOR[rec.nivelGlobal] }]}>
          <Text style={{ fontFamily: "Helvetica-Bold", color: COLOR[rec.nivelGlobal], marginBottom: 4 }}>
            Semáforo {NIVEL_LABEL[rec.nivelGlobal].toUpperCase()} · {TIPO_LABEL[rec.tipo]}
          </Text>
          <Text>{tx(rec.textoSimple)}</Text>
          {credito && credito.monto > 0 && (
            <Text style={{ marginTop: 6, fontFamily: "Helvetica-Bold" }}>
              {tx(`${rec.tipo === "credito" ? "Crédito" : "Crédito puente"}: ${soles(credito.monto)} · ${credito.plazoMeses} meses · ${credito.graciaMeses} meses de gracia · cuota ${soles(credito.cuota)}`)}
            </Text>
          )}
        </View>

        <Text style={st.h2}>2. Los 5 datos del negocio</Text>
        {[
          ["Actividad", SECTOR_LABEL[e.sector]],
          ["Ventas en un mes normal", soles(e.ventasMensuales)],
          ["Costos que suben con la venta", pct(e.costosVariablesPct)],
          ["Gastos fijos del mes", soles(e.costosFijosMensuales)],
          ["Cuota que ya paga", soles(e.cuotaActual)],
          ["Ahorros y efectivo", soles(e.cajaDisponible)],
          ["Último crédito recibido", soles(e.ultimoCreditoMonto ?? 0)],
        ].map(([k, v]) => (
          <View key={k} style={st.fila}>
            <Text style={st.celdaL}>{k}</Text>
            <Text style={st.celdaR}>{tx(v)}</Text>
          </View>
        ))}

        <Text style={st.h2}>3. Tres escenarios</Text>
        <View style={st.tabla}>
          <View style={{ flexDirection: "row" }}>
            {["Escenario", "Ventas", "Tras gastos", "Tras su cuota", "Caja aguanta", "Cuota nueva máx.", "Semáforo"].map((h) => (
              <Text key={h} style={st.th}>
                {h}
              </Text>
            ))}
          </View>
          {ESCENARIOS.map((id) => {
            const x = r.escenarios[id];
            return (
              <View key={id} style={{ flexDirection: "row", borderTopWidth: 0.5, borderTopColor: "#d6d3d1" }}>
                <Text style={st.td}>{ESCENARIO_LABEL[id]}</Text>
                <Text style={st.td}>{tx(soles(x.ventas))}</Text>
                <Text style={st.td}>{tx(soles(x.margenOperativo))}</Text>
                <Text style={st.td}>{tx(soles(x.flujoLibre))}</Text>
                <Text style={st.td}>{tx(meses(x.mesesQueAguantaCaja))}</Text>
                <Text style={st.td}>{tx(soles(x.cuotaMaximaPagable))}</Text>
                <Text style={[st.td, { color: COLOR[x.nivel], fontFamily: "Helvetica-Bold" }]}>{NIVEL_LABEL[x.nivel]}</Text>
              </View>
            );
          })}
        </View>

        <Text style={st.h2}>4. Supuestos (ajustar con datos de la MYPE)</Text>
        {rec.supuestos.map((s) => (
          <Text key={s} style={st.li}>
            • {tx(s)}
          </Text>
        ))}

        <Text style={st.h2}>5. Fuentes</Text>
        {rec.fuentes.map((s) => (
          <Text key={s} style={st.li}>
            • {tx(s)}
          </Text>
        ))}

        <Text style={st.h2}>6. Privacidad</Text>
        <Text style={st.li}>
          Sus datos solo se usan para esta simulación (Ley 29733). Se procesaron en su navegador y no se enviaron a ningún servidor ni a ninguna IA externa.
        </Text>

        <Text style={st.pie} fixed>
          Ayni Qullqi · Hackathon «Soluciones MYPE frente al Fenómeno El Niño – Cusco 2026» · Documento de demostración, no constituye una oferta de crédito.
        </Text>
      </Page>
    </Document>
  );
}
