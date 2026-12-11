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
}

/** Idiomas con traducción revisada. Runasimi: pendiente de revisión (se muestra el español entre corchetes). */
export const QU_PENDIENTE = true;

type Texto = { es: string; qu: string | null };

const T = {
  contacto: { es: "Qullqi Masi (simulación)", qu: null },
  enLinea: { es: "en línea", qu: null },
  escribiendo: { es: "escribiendo…", qu: null },
  alerta: {
    es: "⚠️ Alerta de demostración: su distrito {distrito} tiene nivel {nivel} por {riesgo} en {periodo}. Es un aviso ficticio para la demo.",
    qu: null, // QU: revisar con el líder del equipo
  },
  alertaVerde: {
    es: "ℹ️ Alerta de demostración: por ahora su distrito {distrito} no tiene alerta. Igual puede prepararse.",
    qu: null, // QU: revisar con el líder del equipo
  },
  audio: { es: "Escuche el aviso", qu: null },
  invitacion: { es: "¿Quiere saber si su negocio aguanta una emergencia? Con 5 datos le damos un diagnóstico.", qu: null }, // QU: revisar
  si: { es: "Sí, quiero saber", qu: null },
  ahoraNo: { es: "Ahora no", qu: null },
  ahoraNoRespuesta: { es: "Está bien. Cuando quiera, vuelva a esta pantalla.", qu: null },
  consentimiento: {
    es: "🔒 Sus datos solo se usan para esta simulación y se quedan en este dispositivo. No se envían a ningún servidor (Ley 29733). ¿Acepta?",
    qu: null, // QU: revisar
  },
  acepto: { es: "Acepto", qu: null },
  pedirDatos: { es: "Gracias. Son 5 preguntas sobre su negocio. Si no sabe una, toque «No sé» y le ayudamos a calcularla.", qu: null },
  verResultado: { es: "Ver mi diagnóstico", qu: null },
  diagnostico: { es: "Este es su diagnóstico:", qu: null },
  escenarios: { es: "Y así le iría en tres escenarios:", qu: null },
  recomendacion: { es: "Mi recomendación:", qu: null },
  verRuta: { es: "Ver ruta de financiamiento", qu: null },
  compradores: { es: "Ver compradores (ficticios)", qu: null },
  informe: { es: "Descargar mi pasaporte PDF", qu: null },
  consejos: { es: "Ver consejos", qu: null },
  compradoresIntro: { es: "Compradores FICTICIOS de la demo que compran productos como los suyos:", qu: null },
  informeListo: { es: "📄 Su pasaporte financiero se genera en este dispositivo.", qu: null },
  incompleto: { es: "Faltan datos para el diagnóstico. Puede completarlos en «Mi perfil».", qu: null },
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
