// Sesiones demo efímeras en memoria: token opaco aleatorio, TTL, límite de memoria y aislamiento.
// Limitación documentada: al reiniciar el servicio (o si Render lo duerme) se pierden.
import { randomBytes } from "node:crypto";
import type { Decisiones } from "@ayni/financial-engine";

export interface SesionDemo {
  creada: number;
  expira: number;
  decisiones: Decisiones;
}

export class SessionStore {
  private sesiones = new Map<string, SesionDemo>();

  constructor(
    private ttlMs: number,
    private max: number,
    private ahora: () => number = Date.now,
  ) {}

  crear(): { token: string; sesion: SesionDemo } {
    this.purgar();
    while (this.sesiones.size >= this.max) {
      const masAntigua = this.sesiones.keys().next().value;
      if (masAntigua === undefined) break;
      this.sesiones.delete(masAntigua);
    }
    const token = randomBytes(32).toString("base64url");
    const t = this.ahora();
    const sesion: SesionDemo = { creada: t, expira: t + this.ttlMs, decisiones: {} };
    this.sesiones.set(token, sesion);
    return { token, sesion };
  }

  obtener(token: string): SesionDemo | undefined {
    const s = this.sesiones.get(token);
    if (!s) return undefined;
    if (s.expira <= this.ahora()) {
      this.sesiones.delete(token);
      return undefined;
    }
    return s;
  }

  reiniciar(token: string): SesionDemo | undefined {
    const s = this.obtener(token);
    if (s) s.decisiones = {};
    return s;
  }

  get tamano(): number {
    return this.sesiones.size;
  }

  private purgar() {
    const t = this.ahora();
    for (const [k, s] of this.sesiones) if (s.expira <= t) this.sesiones.delete(k);
  }
}
