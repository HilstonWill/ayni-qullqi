// Repositorio de solo lectura sobre los fixtures ficticios del paquete compartido.
// Nunca escribe en los archivos seed: las acciones de la demo viven en sesiones en memoria.
import {
  ALERTAS,
  CARTERA,
  COMPRADORES,
  FINANCIAMIENTO,
  FUENTES,
  SEGUROS,
  SUPUESTOS_BASE,
  type ClienteFicticio,
} from "@ayni/financial-engine";

function congelar<T>(x: T): T {
  if (x && typeof x === "object") {
    Object.freeze(x);
    for (const v of Object.values(x)) congelar(v);
  }
  return x;
}

export const fixtures = congelar({
  supuestos: SUPUESTOS_BASE,
  alertas: ALERTAS,
  cartera: CARTERA,
  compradores: COMPRADORES,
  financiamiento: FINANCIAMIENTO,
  seguros: SEGUROS,
  fuentes: FUENTES,
});

export function buscarCliente(id: string): ClienteFicticio | undefined {
  return fixtures.cartera.find((c) => c.id === id);
}
