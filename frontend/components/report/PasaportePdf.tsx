// Pasaporte financiero (@react-pdf/renderer). Se genera en el navegador; no hay URL pública ni QR.
import { Document, Page, StyleSheet, Text, View } from "@react-pdf/renderer";
import { ESCENARIOS, METHODOLOGY_VERSION, RIESGOS_SENSIBLES, pct, puntos, soles, textoMeses, type Nivel, type ResultadoEvaluacion } from "@ayni/financial-engine";
import { DECISION_LABEL, ESCENARIO_LABEL, FORMALIZACION_LABEL, NIVEL_LABEL, RIESGO_LABEL, SECTOR_LABEL } from "@/lib/labels";
import type { MypeDatos } from "@/store/mype";

// Helvetica (WinAnsi) no tiene algunos símbolos: se reemplazan.
const tx = (s: string) => s.replace(/−/g, "-").replace(/≥/g, ">=").replace(/≤/g, "<=").replace(/[⚠️✅ℹ️🔒📄]/gu, "");
const COLOR: Record<Nivel, string> = { verde: "#15803D", ambar: "#B45309", rojo: "#B42318" };

const st = StyleSheet.create({
  page: { padding: 34, paddingBottom: 54, fontSize: 9.5, fontFamily: "Helvetica", color: "#0F172A" },
  aviso: { backgroundColor: "#0F172A", color: "#FEF3C7", padding: 6, fontSize: 8, textAlign: "center", marginBottom: 10 },
  cab: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end", borderBottomWidth: 2, borderBottomColor: "#1D4ED8", paddingBottom: 6 },
  titulo: { fontSize: 18, fontFamily: "Helvetica-Bold", color: "#1D4ED8" },
  meta: { fontSize: 8, color: "#475569", textAlign: "right" },
  h2: { fontSize: 11, fontFamily: "Helvetica-Bold", marginTop: 12, marginBottom: 5, color: "#0D9488" },
  fila: { flexDirection: "row", borderBottomWidth: 0.5, borderBottomColor: "#E2E8F0", paddingVertical: 2.5 },
  l: { width: "55%", color: "#475569" },
  r: { width: "45%", textAlign: "right", fontFamily: "Helvetica-Bold" },
  th: { flex: 1, padding: 3, fontFamily: "Helvetica-Bold", backgroundColor: "#F1F5F9", fontSize: 8 },
  td: { flex: 1, padding: 3, fontSize: 8 },
  caja: { borderWidth: 1, borderRadius: 4, padding: 8 },
  li: { marginBottom: 2, color: "#334155" },
  pie: { position: "absolute", bottom: 20, left: 34, right: 34, fontSize: 7, color: "#64748B", textAlign: "center" },
});

export interface DatosPasaporte {
  codigo: string;
  fecha: string;
  mype: MypeDatos;
  ev: ResultadoEvaluacion;
  distrito: string;
  provincia: string;
  origen: "demo" | "privado";
}

function Fila({ k, v }: { k: string; v: string }) {
  return (
    <View style={st.fila}>
      <Text style={st.l}>{k}</Text>
      <Text style={st.r}>{tx(v)}</Text>
    </View>
  );
}

export function PasaportePdf({ d }: { d: DatosPasaporte }) {
  const { mype: m, ev } = d;
  const e = m.entrada;
  const ind = ev.diagnostico.indicadores;
  const f = ev.financiamiento;
  const sensibles = m.riesgosSensibles.length > 0 && m.incluirSensiblesEnPdf;
  const riesgoTexto = RIESGOS_SENSIBLES.includes(ev.riesgo) && !m.incluirSensiblesEnPdf ? "Riesgo declarado (no incluido por privacidad)" : RIESGO_LABEL[ev.riesgo];
  return (
    <Document title={`Pasaporte financiero ${d.codigo}`} author="Qullqi Masi (demo)" creator="Qullqi Masi" producer="Qullqi Masi">
      <Page size="A4" style={st.page}>
        <Text style={st.aviso}>
          {d.origen === "demo" ? "DATOS FICTICIOS DE DEMOSTRACIÓN · " : ""}Información declarada y orientativa · No es certificación ni aprobación crediticia
        </Text>
        <View style={st.cab}>
          <View>
            <Text style={st.titulo}>Pasaporte financiero MYPE</Text>
            <Text style={{ color: "#475569" }}>{tx(`${m.perfil.nombreComercial || "MYPE (nombre no declarado)"} · ${d.distrito} (${d.provincia})`)}</Text>
          </View>
          <View>
            <Text style={st.meta}>Código local: {d.codigo}</Text>
            <Text style={st.meta}>Fecha: {d.fecha}</Text>
            <Text style={st.meta}>Metodología v{METHODOLOGY_VERSION}</Text>
          </View>
        </View>

        <Text style={st.h2}>1. Perfil</Text>
        <Fila k="Actividad" v={SECTOR_LABEL[e.sector]} />
        <Fila k="Formalización" v={e.formalizacion ? FORMALIZACION_LABEL[e.formalizacion] : "No declarada"} />
        <Fila k="Antigüedad / trabajadores" v={`${m.perfil.antiguedadAnios ?? "—"} años / ${m.perfil.trabajadores ?? "—"}`} />
        <Fila
          k="Garante / socios"
          v={`${m.perfil.garante === true ? "Sí" : m.perfil.garante === false ? "No" : "No declarado"} / ${m.perfil.socios ?? "No declarado"}`}
        />
        {m.perfil.temporadaAlta ? <Fila k="Temporada alta" v={m.perfil.temporadaAlta} /> : null}
        <Fila k="Riesgo evaluado" v={riesgoTexto} />
        <Fila k="Alerta del distrito (ficticia)" v={NIVEL_LABEL[ev.nivelAlerta]} />

        <Text style={st.h2}>2. Indicadores (mes normal)</Text>
        {ind ? (
          <>
            <Fila k="Ventas / costos variables / fijos" v={`${soles(ind.ventas)} / ${soles(ind.costosVariables)} / ${soles(ind.costosFijos)}`} />
            <Fila k="Flujo libre del mes" v={soles(ind.flujoLibre)} />
            <Fila k="Caja efectiva" v={soles(ind.cajaEfectiva)} />
            <Fila k="Cuota actual / servicio de deuda" v={`${soles(e.cuotaActual)} / ${puntos(ind.ratioServicioDeudaPct)}`} />
            <Fila k="Cobertura de deuda" v={ind.coberturaDeuda === null ? "Sin deuda" : `${ind.coberturaDeuda.toFixed(2)} veces`} />
            <Fila k="Autonomía sin ventas" v={ind.autonomiaSinVentasMeses === null ? "—" : `${ind.autonomiaSinVentasMeses.toFixed(1)} meses`} />
            <Fila k="Patrimonio estimado" v={`${soles(ind.patrimonioEstimado)}${ind.patrimonioParcial ? " (parcial)" : ""}`} />
            <Fila k="Semáforo del diagnóstico" v={ev.diagnostico.nivel ? NIVEL_LABEL[ev.diagnostico.nivel] : "Incompleto"} />
          </>
        ) : (
          <Text style={st.li}>Diagnóstico incompleto: faltan {ev.diagnostico.faltantes.join(", ")}.</Text>
        )}

        {ev.escenarios && (
          <>
            <Text style={st.h2}>3. Tres escenarios</Text>
            <View style={{ borderWidth: 0.5, borderColor: "#E2E8F0" }}>
              <View style={{ flexDirection: "row" }}>
                {["Escenario", "Supuestos", "Ventas", "Flujo/mes", "Caja alcanza", "Brecha", "Nivel"].map((h) => (
                  <Text key={h} style={st.th}>
                    {h}
                  </Text>
                ))}
              </View>
              {ESCENARIOS.map((id) => {
                const x = ev.escenarios![id];
                return (
                  <View key={id} style={{ flexDirection: "row", borderTopWidth: 0.5, borderTopColor: "#E2E8F0" }}>
                    <Text style={st.td}>{ESCENARIO_LABEL[id]}</Text>
                    <Text style={st.td}>{tx(`-${pct(x.parametros.caidaVentas)} ventas, +${pct(x.parametros.alzaCostos)} costos, ${x.parametros.diasInterrupcion} días`)}</Text>
                    <Text style={st.td}>{tx(soles(x.ventas))}</Text>
                    <Text style={st.td}>{tx(soles(x.flujoLibre))}</Text>
                    <Text style={st.td}>{tx(x.autonomiaMeses === null ? "No se agota" : textoMeses(x.autonomiaMeses))}</Text>
                    <Text style={st.td}>{tx(soles(x.brecha))}</Text>
                    <Text style={[st.td, { color: COLOR[x.nivel], fontFamily: "Helvetica-Bold" }]}>{NIVEL_LABEL[x.nivel]}</Text>
                  </View>
                );
              })}
            </View>
            <Text style={{ fontSize: 8, color: "#475569", marginTop: 3 }}>
              {tx(`Brecha de caja en el escenario severo: ${soles(ev.escenarios.severo.brecha)}. La brecha no es capacidad de endeudamiento.`)}
            </Text>
          </>
        )}

        <Text style={st.h2}>4. Ruta de financiamiento</Text>
        <View style={[st.caja, { borderColor: f.nivel ? COLOR[f.nivel] : "#64748B" }]}>
          <Text style={{ fontFamily: "Helvetica-Bold", marginBottom: 3 }}>{DECISION_LABEL[f.decision]}</Text>
          <Text>{tx(f.textoSimple)}</Text>
        </View>

        <Text style={st.h2}>5. Recomendaciones</Text>
        {ev.reglas
          .filter((r) => sensibles || r.id !== "inseguridad")
          .slice(0, 6)
          .map((r) => (
            <Text key={r.id} style={st.li}>
              • {tx(`${r.titulo}: ${r.pasos[0] ?? ""}`)}
            </Text>
          ))}

        <Text style={st.h2}>6. Supuestos y origen de datos</Text>
        {f.supuestos.map((s) => (
          <Text key={s} style={st.li}>
            • {tx(s)}
          </Text>
        ))}
        <Text style={st.li}>
          • Origen: {d.origen === "demo" ? "MYPE ficticia del modo demo." : "datos declarados por la MYPE en su dispositivo; no verificados."} Cálculo local en el navegador; ningún dato se envió a
          servidores.
        </Text>
        {sensibles && <Text style={st.li}>• Riesgos sensibles declarados (con consentimiento): {m.riesgosSensibles.map((r) => RIESGO_LABEL[r]).join(", ")}.</Text>}

        <Text style={st.pie} fixed>
          Qullqi Masi · Información declarada, orientativa; no es certificación ni aprobación crediticia. Código {d.codigo} sin validez externa.
        </Text>
      </Page>
    </Document>
  );
}
