// Diagnóstico explicable: liquidez, flujo, cobertura, registros y preparación.
// No es un scoring bancario oficial. Umbrales configurables en Supuestos.
import { d, dmax, num } from "./decimal";
import { puntos, soles } from "./format";
import { cajaEfectiva, completar } from "./stress";
import type { Diagnostico, EntradaCompleta, EntradaMype, FactorDiagnostico, Indicadores, Nivel, Supuestos } from "./types";

const conocido = (v: number | null | undefined): v is number => v !== null && v !== undefined && Number.isFinite(v);

export function calcularIndicadores(e: EntradaCompleta, s: Supuestos): Indicadores {
  const ventas = d(e.ventasMensuales);
  const cv = ventas.times(e.costosVariablesPct);
  const margen = ventas.minus(cv).minus(e.costosFijosMensuales);
  const flujo = margen.minus(e.cuotaActual);
  const caja = cajaEfectiva(e);
  const gastosInevitables = d(e.costosFijosMensuales).plus(e.cuotaActual);

  const activosConocidos = [e.inventario, e.cuentasPorCobrar];
  const pasivosConocidos = [e.deudaTotal, e.cuentasPorPagar];
  const activos = activosConocidos.filter(conocido).reduce((a, x) => a.plus(x), d(caja));
  const pasivos = pasivosConocidos.filter(conocido).reduce((a, x) => a.plus(x), d(0));
  const patrimonioParcial = [...activosConocidos, ...pasivosConocidos].some((x) => !conocido(x));

  return {
    ventas: e.ventasMensuales,
    costosVariables: num(cv),
    costosFijos: e.costosFijosMensuales,
    margenOperativo: num(margen),
    flujoLibre: num(flujo),
    margenCajaPct: ventas.isZero() ? null : num(flujo.div(ventas).times(100)),
    ratioServicioDeudaPct: ventas.isZero() ? null : num(d(e.cuotaActual).div(ventas).times(100)),
    coberturaDeuda: e.cuotaActual > 0 ? num(margen.div(e.cuotaActual)) : null,
    coberturaEstado: e.cuotaActual > 0 ? "calculada" : "sin_deuda",
    capacidadNuevaCuota: num(dmax(d(0), flujo.times(s.factorSeguridad))),
    cajaEfectiva: caja,
    gastosInevitables: num(gastosInevitables),
    autonomiaSinVentasMeses: gastosInevitables.isZero() ? null : num(d(caja).div(gastosInevitables)),
    patrimonioEstimado: num(activos.minus(pasivos)),
    patrimonioParcial,
  };
}

function factores(e: EntradaCompleta, ind: Indicadores, s: Supuestos): FactorDiagnostico[] {
  const flujo: FactorDiagnostico = {
    id: "flujo",
    titulo: "Flujo del mes",
    estado: ind.flujoLibre < 0 ? "critico" : "ok",
    valor: soles(ind.flujoLibre),
    explicacion:
      ind.flujoLibre < 0
        ? "Lo que vende no alcanza para cubrir costos y cuota: hay déficit cada mes."
        : "Después de costos y cuota, el negocio genera un excedente.",
  };

  const reserva = ind.autonomiaSinVentasMeses;
  const liquidez: FactorDiagnostico = {
    id: "liquidez",
    titulo: "Reserva de caja",
    estado: reserva === null ? "ok" : reserva >= s.umbralReservaMeses ? "ok" : "alerta",
    valor: reserva === null ? "sin gastos inevitables" : `${reserva.toLocaleString("es-PE", { maximumFractionDigits: 1 })} meses`,
    explicacion:
      reserva === null
        ? "No declara costos fijos ni cuota."
        : `Su caja cubre ${reserva.toLocaleString("es-PE", { maximumFractionDigits: 1 })} meses de costos fijos y cuota sin vender nada (mínimo sugerido: ${s.umbralReservaMeses}).`,
  };

  const cob = ind.coberturaDeuda;
  const cobertura: FactorDiagnostico = {
    id: "cobertura",
    titulo: "Cobertura de la deuda",
    estado: cob === null ? "no_aplica" : cob < 1 ? "critico" : cob < s.umbralCobertura ? "alerta" : "ok",
    valor: cob === null ? "sin deuda" : `${cob.toLocaleString("es-PE", { maximumFractionDigits: 2 })} veces`,
    explicacion:
      cob === null
        ? "No tiene cuota actual."
        : `El margen operativo cubre ${cob.toLocaleString("es-PE", { maximumFractionDigits: 2 })} veces la cuota (sugerido ≥ ${s.umbralCobertura}). La cuota es el ${puntos(
            ind.ratioServicioDeudaPct,
          )} de sus ventas.`,
  };

  const rv = e.registraVentas;
  const rg = e.registraGastos;
  const registros: FactorDiagnostico = {
    id: "registros",
    titulo: "Registros de ventas y gastos",
    estado: rv == null && rg == null ? "desconocido" : rv === false || rg === false ? "alerta" : "ok",
    valor: [rv ? "ventas" : null, rg ? "gastos" : null].filter(Boolean).join(" y ") || (rv == null && rg == null ? "no declarado" : "no registra"),
    explicacion:
      rv === false || rg === false
        ? "Sin registros diarios, las cifras son estimaciones y es más difícil sustentar un crédito."
        : rv == null && rg == null
          ? "No se indicó si lleva registros (no penaliza)."
          : "Lleva registros: sus cifras son más confiables.",
  };

  const seguro = e.tieneSeguro;
  const plan = e.tienePlanContinuidad;
  const preparacion: FactorDiagnostico = {
    id: "preparacion",
    titulo: "Preparación ante emergencias",
    estado: seguro == null && plan == null ? "desconocido" : seguro || plan ? "ok" : "alerta",
    valor: [seguro ? "seguro" : null, plan ? "plan de continuidad" : null].filter(Boolean).join(" + ") || (seguro == null && plan == null ? "no declarado" : "ninguno"),
    explicacion:
      seguro || plan
        ? "Tiene al menos una herramienta para enfrentar una emergencia."
        : seguro == null && plan == null
          ? "No se indicó (no penaliza)."
          : "No tiene seguro ni plan de continuidad: una emergencia golpearía directo a la caja.",
  };

  return [liquidez, flujo, cobertura, registros, preparacion];
}

/**
 * Semáforo: rojo si hay déficit o el margen no cubre la cuota; ámbar si el flujo no es negativo pero
 * hay reservas insuficientes u otras debilidades; verde si todo está en orden.
 * Datos esenciales faltantes → "incompleto" (nunca verde automático). La informalidad no penaliza.
 */
export function diagnosticar(e: EntradaMype, s: Supuestos): Diagnostico {
  const { entrada, faltantes } = completar(e);
  if (!entrada) {
    return {
      estado: "incompleto",
      nivel: null,
      faltantes,
      indicadores: null,
      factores: [],
      resumen: `Faltan ${faltantes.length} dato(s) esencial(es) para el diagnóstico. Puede marcarlos como "no sé" y completarlos después.`,
    };
  }
  const indicadores = calcularIndicadores(entrada, s);
  const fs = factores(entrada, indicadores, s);
  const nivel: Nivel = fs.some((f) => f.estado === "critico") ? "rojo" : fs.some((f) => f.estado === "alerta") ? "ambar" : "verde";
  const resumen =
    nivel === "rojo"
      ? "Su negocio tiene déficit o no cubre sus obligaciones con lo que genera. Priorice ajustar costos y conversar sobre su deuda actual."
      : nivel === "ambar"
        ? "Su negocio se sostiene, pero tiene puntos débiles que conviene reforzar antes de una emergencia."
        : "Su negocio genera excedente, cubre su deuda y tiene reserva suficiente bajo estos supuestos.";
  return { estado: "completo", nivel, faltantes: [], indicadores, factores: fs, resumen };
}
