// Guion bilingüe del chat (máquina de estados).
// QU: revisar con el líder del equipo. Regla de la demo: NO inventar quechua.
// Mientras no haya traducción validada, el texto en runasimi es el español entre corchetes.

export type Idioma = "es" | "qu";

export enum ChatPaso {
  Alerta = 0,
  Invitacion = 1,
  Consentimiento = 2,
  Datos = 3,
  Resultado = 4,
  Confirmado = 5,
}

type Texto = { es: string; qu: string | null };

const T = {
  contacto: { es: "Ayni Qullqi · Caja Cusco", qu: null },
  enLinea: { es: "en línea", qu: null },
  escribiendo: { es: "escribiendo…", qu: null },
  alerta: {
    es: "⚠️ Aviso SENAMHI/ENFEN: su distrito {distrito} está en riesgo {nivel} de sequía para {meses}.",
    qu: null, // QU: revisar con el líder del equipo
  },
  alertaVerde: {
    es: "ℹ️ Aviso SENAMHI/ENFEN: por ahora su distrito {distrito} no tiene alerta de sequía. Le avisaremos si cambia.",
    qu: null, // QU: revisar con el líder del equipo
  },
  audio: { es: "Escuche el aviso", qu: null },
  invitacion: { es: "¿Quiere saber si su negocio aguanta la sequía? Responda con 5 datos.", qu: null }, // QU: revisar
  si: { es: "Sí, quiero saber", qu: null },
  ahoraNo: { es: "Ahora no", qu: null },
  ahoraNoRespuesta: { es: "Está bien. Cuando quiera, escriba HOLA y lo ayudamos.", qu: null },
  consentimiento: {
    es: "🔒 Sus datos solo se usan para esta simulación. Se quedan en este teléfono y no se envían a nadie (Ley 29733). ¿Acepta?",
    qu: null, // QU: revisar
  },
  acepto: { es: "Acepto", qu: null },
  pedirDatos: { es: "Gracias. Escriba sus datos aquí. Los resultados cambian al momento.", qu: null },
  verResultado: { es: "Listo, ver mi resultado", qu: null },
  resultado: { es: "Este es el resultado de su prueba de estrés El Niño:", qu: null },
  activar: { es: "Activar mi preaprobación", qu: null },
  activarPuente: { es: "Activar crédito puente", qu: null },
  reprogramar: { es: "Pedir reprogramación", qu: null },
  compradores: { es: "Ver compradores", qu: null },
  informe: { es: "Descargar mi informe", qu: null },
  confirmado: {
    es: "✅ Listo. Su crédito de {monto} queda preaprobado (simulación). Si la sequía se confirma en su distrito, se libera sin trámites nuevos.",
    qu: null, // QU: revisar
  },
  confirmadoReprogramacion: {
    es: "✅ Listo. Su pedido de reprogramación (DU 015-2026) fue enviado a su asesor de la Caja (simulación). Lo llamarán en 48 horas.",
    qu: null, // QU: revisar
  },
  compradoresIntro: { es: "Estos compradores aliados compran productos como los suyos:", qu: null },
  informeListo: { es: "📄 Su informe se está descargando.", qu: null },
  mesesAlerta: { es: "diciembre 2026 a febrero 2027", qu: null },
} satisfies Record<string, Texto>;

export type ClaveTexto = keyof typeof T;

export function t(clave: ClaveTexto, idioma: Idioma, vars: Record<string, string> = {}): string {
  const entrada: Texto = T[clave];
  const base = idioma === "qu" ? (entrada.qu ?? `[${entrada.es}]`) : entrada.es;
  return base.replace(/\{(\w+)\}/g, (_, k: string) => vars[k] ?? `{${k}}`);
}

/** Ruta del audio grabado por el líder del equipo (public/audio). */
export function rutaAudio(idioma: Idioma): string {
  return idioma === "qu" ? "/audio/alerta-qu.mp3" : "/audio/alerta-es.mp3";
}
