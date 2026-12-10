// Recomendación de respaldo (sección 7.3 de la especificación). Función pura.
import { soles, textoGracia } from "./format";
import { cuotaConGracia, montoMaximo, redondearAbajo100, tasaMensual } from "./loan";
import { calcularEscenarios } from "./stress";
import type { EntradaMype, Nivel, Recomendacion, ResultadoPrueba, Supuestos } from "./types";

export const FUENTES_MOTOR = [
  "CENEPRED / GORE Cusco: escenario de riesgo por sequía El Niño 2026-2027",
  "ENFEN: comunicado oficial vigente",
  "DU 015-2026 (MEF): garantías y reprogramación para MYPE afectadas",
  "BCRP: comportamiento de la mora durante El Niño 1997-98",
];

/** Tope del crédito: min(50 % del último crédito, S/ 10,000). Sin historial: topeSinHistorial. */
export function calcularTope(e: EntradaMype, s: Supuestos): number {
  const ultimo = e.ultimoCreditoMonto ?? 0;
  if (ultimo > 0) return Math.min(s.topePctUltimoCredito * ultimo, s.topeMaximo);
  return Math.min(s.topeSinHistorial, s.topeMaximo);
}

export function recomendar(e: EntradaMype, nivelDistrito: Nivel, supuestosBase: Supuestos): ResultadoPrueba {
  const s: Supuestos = e.tea !== undefined ? { ...supuestosBase, tea: e.tea } : supuestosBase;
  const escenarios = calcularEscenarios(e, s);
  const i = tasaMensual(s.tea);
  const graciaDistrito = s.graciaPorNivel[nivelDistrito] ?? 0;
  const tope = calcularTope(e, s);

  const supuestos = [
    `Caída de ventas (${e.sector}): moderada ${Math.round(s.caidas[e.sector].moderada * 100)} %, fuerte ${Math.round(
      s.caidas[e.sector].fuerte * 100,
    )} % (supuesto, ajustar con datos de la MYPE)`,
    `Alza de costos variables: moderada ${Math.round(s.alzaCostos.moderada * 100)} %, fuerte ${Math.round(
      s.alzaCostos.fuerte * 100,
    )} % (forraje, agua; supuesto)`,
    `TEA ${Math.round(s.tea * 1000) / 10} % (DEMO), sistema francés`,
    `La cuota nueva no supera el ${Math.round(s.factorSeguridad * 100)} % del flujo libre (factor de seguridad)`,
    `Gracia según el semáforo del distrito (${nivelDistrito}): ${graciaDistrito} mes(es); intereses capitalizados`,
    `Tope: ${soles(tope)} (50 % del último crédito, máximo ${soles(s.topeMaximo)})`,
  ];

  const credito = (cuotaObjetivo: number, plazo: number) => {
    const g = Math.min(graciaDistrito, plazo - 1);
    const monto = redondearAbajo100(Math.min(tope, montoMaximo(cuotaObjetivo, plazo, g, i)));
    const cuota = monto > 0 ? cuotaConGracia(monto, plazo, g, i) : 0;
    return { monto, plazoMeses: plazo, graciaMeses: g, cuota };
  };

  const base = { supuestos, fuentes: FUENTES_MOTOR, tope };

  // 1) Verde: pagable incluso con sequía fuerte.
  if (escenarios.fuerte.cuotaMaximaPagable > 0) {
    const c = credito(escenarios.fuerte.cuotaMaximaPagable, s.plazoMeses);
    if (c.monto >= s.montoMinimo && escenarios.fuerte.flujoLibre - c.cuota >= 0) {
      const rec: Recomendacion = {
        ...base,
        tipo: "credito",
        ...c,
        nivelGlobal: "verde",
        textoSimple: `Puede pedir hasta ${soles(c.monto)} a ${c.plazoMeses} meses ${textoGracia(c.graciaMeses)}. Su cuota sería ${soles(
          c.cuota,
        )}. Aun si la sequía es fuerte, su negocio podría pagarla.`,
      };
      return { escenarios, recomendacion: rec };
    }
  }

  // 2) Ámbar: solo pagable con sequía moderada → venta anticipada parcial + crédito puente menor a más plazo.
  if (escenarios.moderada.cuotaMaximaPagable > 0) {
    const c = credito(escenarios.moderada.cuotaMaximaPagable, s.plazoMesesAmbar);
    if (c.monto >= s.montoMinimo) {
      const rec: Recomendacion = {
        ...base,
        tipo: "venta_anticipada",
        monto: 0,
        plazoMeses: 0,
        graciaMeses: 0,
        cuota: 0,
        nivelGlobal: "ambar",
        creditoAlternativo: c,
        textoSimple: `Si la sequía es fuerte, sus ventas no alcanzarían para una cuota nueva. Le conviene vender por adelantado una parte de su producción a un comprador aliado. Si la sequía es moderada, podría pagar un crédito menor de hasta ${soles(
          c.monto,
        )} a ${c.plazoMeses} meses ${textoGracia(c.graciaMeses)} (cuota ${soles(c.cuota)}).`,
      };
      return { escenarios, recomendacion: rec };
    }
  }

  // 3) Rojo: no recomendar crédito (evita el sobreendeudamiento).
  const tieneDeuda = e.cuotaActual > 0;
  const rec: Recomendacion = {
    ...base,
    tipo: tieneDeuda ? "reprogramacion" : "venta_anticipada",
    monto: 0,
    plazoMeses: 0,
    graciaMeses: 0,
    cuota: 0,
    nivelGlobal: "rojo",
    textoSimple: tieneDeuda
      ? "Ahora no le conviene un crédito nuevo: aun con sequía moderada no podría pagarlo con seguridad. Le sugerimos pedir la reprogramación de su cuota actual (DU 015-2026) y vender por adelantado a un comprador aliado."
      : "Ahora no le conviene un crédito nuevo: aun con sequía moderada no podría pagarlo con seguridad. Le sugerimos vender por adelantado a un comprador aliado para asegurar su caja.",
  };
  return { escenarios, recomendacion: rec };
}
