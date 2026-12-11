// Ruta de financiamiento responsable y reglas de recomendación (deterministas, sin IA externa).
import { diagnosticar } from "./diagnostics";
import { pct, soles, textoGracia } from "./format";
import { cuotaConGracia, montoMaximo, redondearAbajo100, tasaMensual } from "./loan";
import { calcularEscenarios, completar, proyectarCaja, resumenCaja, type AjustesEscenarios } from "./stress";
import {
  METHODOLOGY_VERSION,
  RIESGOS_SENSIBLES,
  type Diagnostico,
  type EntradaCompleta,
  type EntradaMype,
  type EscenarioId,
  type Nivel,
  type RecomendacionFinanciera,
  type Regla,
  type ResultadoEscenario,
  type ResultadoEvaluacion,
  type Riesgo,
  type Supuestos,
  type Verificacion,
} from "./types";

const RIESGOS_CLIMATICOS: Riesgo[] = ["el_nino", "sequia", "inundacion", "helada", "deslizamiento"];
const SECTORES_PRODUCCION = ["alpaca_fibra", "agricola", "ganaderia", "agroindustria", "textil", "artesania"];

/** Tope demo: min(50 % del último crédito, S/ 10,000). Sin historial: null (evaluación adicional; no se inventa monto). */
export function calcularTope(e: EntradaMype, s: Supuestos): number | null {
  const ultimo = e.ultimoCreditoMonto ?? 0;
  if (!(ultimo > 0)) return null;
  return Math.min(s.topePctUltimoCredito * ultimo, s.topeMaximo);
}

function supuestosTexto(e: EntradaCompleta, s: Supuestos, nivelAlerta: Nivel, tea: number, sev?: ResultadoEscenario): string[] {
  const lista = [
    `Escenario severo: caída de ventas ${pct(sev?.parametros.caidaVentas ?? 0)}, alza de costos variables ${pct(sev?.parametros.alzaCostos ?? 0)}, ${
      sev?.parametros.diasInterrupcion ?? 0
    } día(s) sin operar, durante ${sev?.parametros.duracionMeses ?? 0} mes(es). Supuestos editables, no pronósticos.`,
    `TEA ${pct(tea, 1)} (referencial de demostración; no es TCEA). Sistema francés.`,
    `La cuota nueva no supera el ${pct(s.factorSeguridad)} del flujo del escenario severo (factor de seguridad configurable, no criterio bancario oficial).`,
    `Gracia demo según la alerta del distrito (${nivelAlerta}): ${s.graciaPorNivel[nivelAlerta]} mes(es), con intereses capitalizados.`,
    `Tope demo: el menor entre ${pct(s.topePctUltimoCredito)} del último crédito y ${soles(s.topeMaximo)}; se redondea hacia abajo a S/ 100.`,
  ];
  if (e.fondoEmergenciaSeparado && e.fondoEmergencia) lista.push(`La caja incluye el fondo de emergencia declarado aparte (${soles(e.fondoEmergencia)}).`);
  return lista;
}

export function recomendarFinanciamiento(
  e: EntradaMype,
  escenarios: Record<EscenarioId, ResultadoEscenario> | null,
  nivelAlerta: Nivel,
  s: Supuestos,
  diagnostico?: Diagnostico,
): RecomendacionFinanciera {
  const { entrada } = completar(e);
  const vacio = { monto: null, plazoMeses: null, graciaMeses: null, cuota: null, tope: null, cuotaObjetivo: 0, verificaciones: [] as Verificacion[] };

  if (!entrada || !escenarios || diagnostico?.estado === "incompleto") {
    return {
      ...vacio,
      decision: "datos_insuficientes",
      nivel: null,
      preaprobable: false,
      alternativa: null,
      textoSimple: "Faltan datos esenciales. Complete sus cinco datos para conocer su ruta de financiamiento.",
      motivos: ["Datos esenciales incompletos: no se evalúa crédito."],
      supuestos: [],
    };
  }

  const tea = e.tea ?? s.tea;
  const sev = escenarios.severo;
  const supuestos = supuestosTexto(entrada, s, nivelAlerta, tea, sev);
  const tope = calcularTope(e, s);

  // 1) Severo deficitario: no se recomienda crédito aunque el moderado sea positivo.
  if (sev.flujoLibre < 0) {
    const repro = entrada.cuotaActual > 0;
    return {
      ...vacio,
      tope,
      decision: "no_recomendado",
      nivel: "rojo",
      preaprobable: false,
      alternativa: repro ? "reprogramacion" : "recuperacion",
      textoSimple: repro
        ? `En el escenario severo su negocio tendría un déficit de ${soles(Math.abs(sev.flujoLibre))} al mes. Un crédito nuevo lo pondría en riesgo. Le conviene consultar con su entidad la reprogramación de su cuota actual y aplicar un plan de recuperación.`
        : `En el escenario severo su negocio tendría un déficit de ${soles(Math.abs(sev.flujoLibre))} al mes. Ahora no le conviene endeudarse: priorice un plan de recuperación (costos, cobros, ventas anticipadas).`,
      motivos: ["El flujo del escenario severo es negativo: no se recomienda ni preaprueba crédito (evita el sobreendeudamiento)."],
      supuestos,
    };
  }

  const cuotaObjetivo = sev.capacidadNuevaCuota;
  const fortalecer = (motivo: string, verificaciones: Verificacion[] = [], extra: Partial<RecomendacionFinanciera> = {}): RecomendacionFinanciera => ({
    ...vacio,
    tope,
    cuotaObjetivo,
    verificaciones,
    decision: "fortalecimiento",
    nivel: "ambar",
    preaprobable: false,
    alternativa: "fortalecimiento",
    textoSimple:
      "Su negocio se sostiene en el escenario severo, pero el margen no alcanza para una cuota nueva segura. Le conviene fortalecer su caja y sus registros antes de pedir un crédito.",
    motivos: [motivo],
    supuestos,
    ...extra,
  });

  // 2) Severo en cero o capacidad insuficiente.
  if (sev.flujoLibre === 0 || cuotaObjetivo <= 0) return fortalecer("El flujo del escenario severo es cero: no hay capacidad para una cuota nueva.");

  const plazo = s.plazoMeses;
  const gracia = Math.min(s.graciaPorNivel[nivelAlerta] ?? 0, plazo - 1);
  const i = tasaMensual(tea);
  const principal = montoMaximo(cuotaObjetivo, plazo, gracia, i);

  // 3) Sin historial: no se inventa monto.
  if (tope === null) {
    return {
      ...vacio,
      cuotaObjetivo,
      plazoMeses: plazo,
      graciaMeses: gracia,
      decision: "evaluacion_adicional",
      nivel: "ambar",
      preaprobable: false,
      alternativa: null,
      textoSimple: `Su negocio podría pagar una cuota de hasta ${soles(cuotaObjetivo)} aun en el escenario severo. Como no declara un crédito anterior, la entidad necesita una evaluación adicional para definir el monto.`,
      motivos: ["Sin historial de crédito declarado: el monto requiere evaluación adicional."],
      supuestos,
    };
  }

  const monto = redondearAbajo100(Math.min(principal, tope));
  if (monto < s.montoMinimo) return fortalecer(`El monto pagable (${soles(monto)}) es menor que el mínimo demo (${soles(s.montoMinimo)}).`);

  const cuota = cuotaConGracia(monto, plazo, gracia, i);
  const caja = proyectarCaja(entrada, sev.parametros, {
    horizonteMeses: Math.max(plazo, sev.proyeccion.length - 1),
    cuotaNueva: cuota,
    graciaMeses: gracia,
    plazoMeses: plazo,
  });
  const { saldoMinimo, primerMesAgotamiento } = resumenCaja(caja);
  const verificaciones: Verificacion[] = [
    { id: "cuota_objetivo", ok: cuota <= cuotaObjetivo + 0.005, detalle: `Cuota ${soles(cuota, 2)} ≤ cuota objetivo ${soles(cuotaObjetivo, 2)}` },
    {
      id: "flujo_severo",
      ok: sev.flujoLibre - cuota >= 0,
      detalle: `Flujo severo después de la cuota nueva: ${soles(sev.flujoLibre - cuota, 2)}`,
    },
    {
      id: "caja_proyectada",
      ok: saldoMinimo >= 0,
      detalle:
        saldoMinimo >= 0
          ? `La caja proyectada no se agota (mínimo ${soles(saldoMinimo)}), sin contar el desembolso.`
          : `La caja proyectada se agota en el mes ${primerMesAgotamiento} con la cuota nueva.`,
    },
  ];
  if (verificaciones.some((v) => !v.ok)) {
    return fortalecer("La verificación con la cuota nueva no se cumple en el escenario severo.", verificaciones);
  }

  return {
    decision: "credito_sugerido",
    nivel: "verde",
    preaprobable: true,
    monto,
    plazoMeses: plazo,
    graciaMeses: gracia,
    cuota,
    tope,
    cuotaObjetivo,
    alternativa: null,
    textoSimple: `Podría solicitar hasta ${soles(monto)} a ${plazo} meses ${textoGracia(gracia)}. Su cuota sería de unos ${soles(
      cuota,
    )}. Aun en el escenario severo, su negocio podría pagarla. Es una simulación orientativa, no una aprobación.`,
    motivos: ["El flujo del escenario severo cubre la cuota con margen de seguridad y la caja no se agota."],
    verificaciones,
    supuestos,
  };
}

export function reglasRecomendacion(
  e: EntradaMype,
  diagnostico: Diagnostico,
  escenarios: Record<EscenarioId, ResultadoEscenario> | null,
  riesgo: Riesgo,
  financiamiento: RecomendacionFinanciera,
  s: Supuestos,
): Regla[] {
  const reglas: Regla[] = [];
  const ind = diagnostico.indicadores;
  const sev = escenarios?.severo;

  if ((ind && ind.flujoLibre < 0) || (sev && sev.flujoLibre < 0)) {
    reglas.push({
      id: "deficit",
      categoria: "costos",
      prioridad: 1,
      titulo: "Revise sus costos y consulte la reprogramación",
      justificacion:
        ind && ind.flujoLibre < 0
          ? "Hoy sus ingresos no cubren costos y cuota."
          : "En el escenario severo sus ingresos no cubrirían costos y cuota.",
      pasos: [
        "Liste sus costos fijos y marque los que puede reducir o postergar.",
        "Revise precios y márgenes de sus productos principales.",
        e.cuotaActual ? "Consulte con su entidad financiera opciones de reprogramación o periodo de gracia antes de atrasarse." : "Evite tomar deuda nueva mientras haya déficit.",
      ],
    });
  }

  if ((ind && ind.autonomiaSinVentasMeses !== null && ind.autonomiaSinVentasMeses < s.umbralReservaMeses) || (sev && sev.brecha > 0)) {
    reglas.push({
      id: "liquidez_baja",
      categoria: "liquidez",
      prioridad: 1,
      titulo: "Fortalezca su liquidez",
      justificacion: sev && sev.brecha > 0 ? `En el escenario severo le faltarían ${soles(sev.brecha)} de caja.` : "Su reserva no cubre un mes de gastos inevitables.",
      pasos: [
        "Cobre cuentas pendientes y acorte plazos de crédito a clientes.",
        "Rote el inventario de lenta salida y evite sobrestock.",
        "Separe un monto fijo semanal como reserva de emergencia.",
      ],
    });
  }

  if (financiamiento.decision !== "credito_sugerido" && SECTORES_PRODUCCION.includes(e.sector)) {
    reglas.push({
      id: "venta_anticipada",
      categoria: "ventas",
      prioridad: 2,
      titulo: "Considere la venta anticipada",
      justificacion: "Asegurar compradores antes del shock protege la caja sin tomar deuda.",
      pasos: [
        "Identifique compradores habituales (acopiadores, cooperativas, compras públicas).",
        "Acuerde precio y fecha por escrito. En la demo, los compradores son ficticios.",
      ],
    });
  }

  if (RIESGOS_CLIMATICOS.includes(riesgo) && (!e.tieneSeguro || !e.tienePlanContinuidad)) {
    reglas.push({
      id: "clima",
      categoria: "clima",
      prioridad: 2,
      titulo: "Prepárese para el riesgo climático",
      justificacion: "Su negocio está expuesto a un riesgo climático sin cobertura completa.",
      pasos: [
        !e.tieneSeguro ? "Pregunte por seguros pertinentes (agrario, multirriesgo, mercadería) y lea sus exclusiones." : "Revise que su seguro cubra este riesgo.",
        !e.tienePlanContinuidad ? "Arme un plan de continuidad: proveedores alternos, stock mínimo, contactos de emergencia." : "Actualice su plan de continuidad.",
      ],
    });
  }

  if (riesgo === "extorsion" || riesgo === "robo") {
    reglas.push({
      id: "inseguridad",
      categoria: "seguridad",
      prioridad: 1,
      titulo: "Use los canales oficiales de asistencia",
      justificacion: "Ante robo o extorsión, la denuncia y la asistencia oficial son el primer paso. Esta herramienta no recopila detalles.",
      pasos: [
        "Comuníquese con la Policía Nacional (línea 105) o acuda a la comisaría más cercana.",
        "Guarde comprobantes de pérdidas para su entidad y su aseguradora.",
        "No comparta detalles sensibles en esta aplicación.",
      ],
    });
  }

  if (riesgo === "falta_proveedor") {
    reglas.push({
      id: "proveedor",
      categoria: "preparacion",
      prioridad: 2,
      titulo: "No dependa de un solo proveedor",
      justificacion: "Si su proveedor principal falla, puede quedarse sin materia prima e incumplir pedidos.",
      pasos: [
        "Identifique al menos un proveedor alterno y pruebe su calidad antes de necesitarlo.",
        "Guarde un stock mínimo de materia prima para las semanas de mayor riesgo.",
        "Antes de cambiar de proveedor, pida una muestra y compare la calidad con su producto de siempre.",
        "Si un pedido se puede retrasar, avise al cliente antes de la fecha comprometida.",
      ],
    });
  }

  if (riesgo === "alza_combustible") {
    reglas.push({
      id: "combustible",
      categoria: "costos",
      prioridad: 2,
      titulo: "Controle el costo del transporte y la energía",
      justificacion: "El alza del combustible sube sus costos aunque venda lo mismo.",
      pasos: [
        "Junte compras y envíos para hacer menos viajes.",
        "Revise sus precios: incluya el nuevo costo de transporte.",
        "Compare proveedores más cercanos.",
      ],
    });
  }

  if (riesgo === "caida_turismo") {
    reglas.push({
      id: "temporada",
      categoria: "ventas",
      prioridad: 2,
      titulo: "Prepárese para la temporada baja",
      justificacion: "Si su principal cliente es el turismo, sus ventas bajan fuera de la temporada alta.",
      pasos: [
        "En temporada alta, separe una parte de las ganancias para los meses bajos.",
        "Busque clientes en otras ciudades: venta por redes, pedidos personalizados y envíos.",
        "Si tiene un crédito, pida que las cuotas se ajusten a su temporada (vea «Calendario de pagos»).",
      ],
    });
  }

  if (riesgo === "sequia" || (riesgo === "el_nino" && (e.sector === "agricola" || e.sector === "agroindustria"))) {
    reglas.push({
      id: "riego",
      categoria: "preparacion",
      prioridad: 2,
      titulo: "Calcule cuánto le costaría proteger su cultivo",
      justificacion: "Una sequía larga obliga a gastar en riego de emergencia y puede subir el precio de la materia prima.",
      pasos: [
        "Anote cuánto le costaría un riego de emergencia (agua, combustible, mano de obra) y compárelo con lo que le queda en un mes normal.",
        "Consulte en su municipalidad o agencia agraria por proyectos de riego tecnificado o reservorios.",
        "Si compra materia prima agrícola, compre con anticipación o acuerde precio con su proveedor.",
      ],
    });
  }

  if (riesgo === "problema_familiar") {
    reglas.push({
      id: "familiar",
      categoria: "deuda",
      prioridad: 1,
      titulo: "Hable con su entidad antes de atrasarse",
      justificacion: "Un problema familiar o de salud puede afectar sus pagos. La reprogramación se pide antes del atraso, no después.",
      pasos: [
        "Comuníquese con su entidad financiera apenas vea que no podrá pagar la cuota completa.",
        "Pregunte por reprogramación o periodo de gracia y por su costo total.",
        "Separe el dinero del negocio del dinero de la casa.",
      ],
    });
  }

  if (riesgo === "caida_ventas" || riesgo === "crisis_economica" || (sev && sev.parametros.caidaVentas >= 0.2)) {
    reglas.push({
      id: "caida_ventas",
      categoria: "ventas",
      prioridad: 2,
      titulo: "Proteja sus ventas",
      justificacion: "El escenario prevé una caída importante de ventas.",
      pasos: [
        "Difunda su oferta por redes sociales y WhatsApp con fotos y precios claros.",
        "Diversifique productos o canales (ferias, pedidos, compras públicas).",
        "Revise precios con base en sus costos reales.",
      ],
    });
  }

  if (e.formalizacion && e.formalizacion !== "formal") {
    reglas.push({
      id: "formalizacion",
      categoria: "formalizacion",
      prioridad: 3,
      titulo: "Avance en su formalización paso a paso",
      justificacion: "La formalización amplía su acceso a crédito y a compras públicas. No es requisito para usar esta herramienta.",
      pasos: ["Revise la lista de formalización progresiva (RUC, comprobantes, cuenta empresarial)."],
    });
  }

  if (e.registraVentas !== true || e.registraGastos !== true) {
    reglas.push({
      id: "registros",
      categoria: "registros",
      prioridad: 2,
      titulo: "Lleve un control diario de ventas y gastos",
      justificacion: "Con registros, sus cifras dejan de ser estimaciones y puede sustentar mejor una solicitud.",
      pasos: ["Anote cada venta y gasto del día (cuaderno o la sección «Mis cuentas» de la app).", "Separe el dinero del negocio del dinero familiar."],
    });
  }

  if (diagnostico.nivel === "verde" && sev?.nivel === "verde") {
    reglas.push({
      id: "favorable",
      categoria: "preparacion",
      prioridad: 3,
      titulo: "Mantenga su buena posición",
      justificacion: "Su negocio resiste el escenario severo bajo estos supuestos.",
      pasos: ["Actualice sus registros cada mes.", "Descargue su pasaporte financiero para conversar con su entidad."],
    });
  }

  return reglas.sort((a, b) => a.prioridad - b.prioridad);
}

export interface OpcionesEvaluacion {
  entrada: EntradaMype;
  riesgo?: Riesgo;
  nivelAlerta?: Nivel;
  supuestos: Supuestos;
  ajustes?: AjustesEscenarios;
}

/** Evaluación completa: diagnóstico + 3 escenarios + financiamiento + reglas. */
export function evaluar(o: OpcionesEvaluacion): ResultadoEvaluacion {
  const riesgo = o.riesgo ?? "el_nino";
  const nivelAlerta = o.nivelAlerta ?? "verde";
  const s: Supuestos = o.entrada.tea != null ? { ...o.supuestos, tea: o.entrada.tea } : o.supuestos;
  const diagnostico = diagnosticar(o.entrada, s);
  const { entrada } = completar(o.entrada);
  const escenarios = entrada ? calcularEscenarios(entrada, riesgo, s, o.ajustes) : null;
  const financiamiento = recomendarFinanciamiento(o.entrada, escenarios, nivelAlerta, s, diagnostico);
  return {
    methodologyVersion: METHODOLOGY_VERSION,
    riesgo,
    nivelAlerta,
    diagnostico,
    escenarios,
    financiamiento,
    reglas: reglasRecomendacion(o.entrada, diagnostico, escenarios, riesgo, financiamiento, s),
  };
}
