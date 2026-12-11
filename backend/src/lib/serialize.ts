// Contrato API: importes como cadenas decimales de dos posiciones; nunca Infinity/NaN (→ null).
import { importe } from "@ayni/financial-engine";

/** Claves que contienen importes en soles. */
const IMPORTES = new Set([
  "ventas", "costosVariables", "costosFijos", "margenOperativo", "flujoLibre", "capacidadNuevaCuota",
  "saldo", "flujo", "perdida", "saldoInicialTrasPerdida", "saldoMinimo", "brecha", "monto", "cuota", "tope",
  "cuotaObjetivo", "cajaEfectiva", "gastosInevitables", "patrimonioEstimado", "perdidaExtraordinaria",
  "ventasMensuales", "costosFijosMensuales", "cuotaActual", "cajaDisponible", "ultimoCreditoMonto", "inventario",
  "cuentasPorCobrar", "cuentasPorPagar", "deudaTotal", "fondoEmergencia", "principalEfectivo", "totalPagado",
  "totalIntereses", "comisiones", "seguros", "saldoInicial", "interes", "amortizacion", "saldoFinal",
  "montoPreaprobado", "brechaAgregada", "topeMaximo", "montoMinimo",
]);

export function serializar(valor: unknown, clave?: string): unknown {
  if (typeof valor === "number") {
    if (!Number.isFinite(valor)) return null;
    return clave && IMPORTES.has(clave) ? importe(valor) : valor;
  }
  if (Array.isArray(valor)) return valor.map((v) => serializar(v, clave));
  if (valor && typeof valor === "object") {
    return Object.fromEntries(Object.entries(valor).map(([k, v]) => [k, serializar(v, k)]));
  }
  return valor;
}
