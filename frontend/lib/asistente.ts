// Asistente «Masi»: preguntas frecuentes de la plataforma, buscadas en el propio navegador.
// No usa IA ni servicios externos: lo que la persona escribe no sale de su equipo.
// Cada respuesta resume lo que ya dice la plataforma (pantallas, guías y README).

export interface Enlace {
  href: string;
  label: string;
}

export interface Respuesta {
  id: string;
  /** Pregunta tal como se muestra en las sugerencias. */
  pregunta: string;
  /** Palabras (sin tildes, en minúsculas) que llevan a esta respuesta. */
  claves: string[];
  texto: string;
  enlaces?: Enlace[];
  /** Rutas donde se sugiere primero (prefijo). */
  rutas?: string[];
}

export const RESPUESTAS: Respuesta[] = [
  {
    id: "que-es",
    pregunta: "¿Qué es Qullqi Masi?",
    claves: ["qullqi", "masi", "plataforma", "sirve", "de que trata", "objetivo", "pagina", "aplicacion"],
    texto:
      "Qullqi Masi le dice a la micro y pequeña empresa cuánto aguanta su negocio si pasa algo (El Niño, sequía, robo…) y cuánto puede pedir prestado sin ahogarse. Es una versión de demostración: no otorga créditos ni vende seguros.",
    enlaces: [{ href: "/mype", label: "Ir a Mi negocio" }],
    rutas: ["/"],
  },
  {
    id: "empezar",
    pregunta: "¿Por dónde empiezo?",
    claves: ["empiezo", "empezar", "comenzar", "inicio", "primero", "primer paso", "como uso", "usar"],
    texto:
      "Toque «Mi negocio» arriba. Puede mirar un ejemplo real (taller de telares o cacao) o poner sus propios datos: son solo 5 preguntas. Luego verá su color y cuánto le queda al mes.",
    enlaces: [
      { href: "/mype/perfil", label: "Poner mis 5 datos" },
      { href: "/mype/asistente", label: "Responder por chat" },
    ],
    rutas: ["/"],
  },
  {
    id: "cinco-datos",
    pregunta: "¿Qué datos me piden?",
    claves: ["datos", "preguntas", "cinco", "5", "piden", "llenar", "formulario", "vende", "materiales", "ahorro", "cuota"],
    texto:
      "Cinco: 1) cuánto vende en un mes normal, 2) de cada S/ 100 que vende cuánto se va en materiales, 3) cuánto paga cada mes aunque no venda, 4) cuánto paga de cuota de préstamos al mes y 5) cuánto tiene ahorrado hoy. El último préstamo es opcional.",
    enlaces: [{ href: "/mype/perfil", label: "Ir a Mis datos" }],
    rutas: ["/mype/perfil", "/mype/asistente"],
  },
  {
    id: "no-se",
    pregunta: "¿Y si no sé un dato?",
    claves: ["no se", "nose", "no conozco", "no recuerdo", "no tengo", "aproximado", "calcular", "estimar", "ayuda dato"],
    texto:
      "Toque «No sé» junto a la pregunta. Le ayudamos a calcularlo (por ejemplo, cuántos vende al mes × a cuánto cada uno) o a elegir una opción aproximada. Si lo deja en blanco, no se cuenta como cero.",
    enlaces: [{ href: "/mype/perfil", label: "Ir a Mis datos" }],
    rutas: ["/mype/perfil"],
  },
  {
    id: "color",
    pregunta: "¿Qué significa mi color?",
    claves: ["color", "verde", "ambar", "amarillo", "rojo", "semaforo", "nivel", "atencion", "riesgo alto", "estado"],
    texto:
      "Verde: su negocio está bien preparado. Ámbar: funciona, pero necesita atención. Rojo: en riesgo, le faltaría dinero si pasa algo. En «Por qué este color» le explicamos qué número lo decide.",
    enlaces: [
      { href: "/mype", label: "Ver mi resumen" },
      { href: "/mype/diagnostico", label: "Por qué este color" },
    ],
    rutas: ["/mype"],
  },
  {
    id: "le-queda",
    pregunta: "¿Qué es «Le queda al mes»?",
    claves: ["queda", "le queda", "sobra", "ganancia", "flujo", "mes", "utilidad", "cuanto gano"],
    texto:
      "Es lo que le sobra en un mes normal: ventas, menos materiales, menos gastos fijos y menos la cuota del préstamo. Si sale negativo, ese mes pierde dinero.",
    enlaces: [{ href: "/mype", label: "Ver mi resumen" }, { href: "/mype/dashboard", label: "Ver gráficos" }],
    rutas: ["/mype"],
  },
  {
    id: "problemas",
    pregunta: "¿Qué problemas puedo probar?",
    claves: ["problema", "problemas", "pasa algo", "nino", "el nino", "sequia", "helada", "robo", "inundacion", "huaico", "extorsion", "estres", "escenario", "riesgo", "riesgos"],
    texto:
      "En «Si pasa algo» puede probar 17 problemas: El Niño, sequía, inundación, helada, huaico, robo, extorsión, caída de ventas, subida de costos o del combustible, baja del turismo, falta de proveedor, problema familiar y más. Le decimos cuánto le faltaría y cuántos meses aguanta.",
    enlaces: [{ href: "/mype/riesgos", label: "Probar un problema" }],
    rutas: ["/mype/riesgos"],
  },
  {
    id: "escenarios",
    pregunta: "¿Qué es normal, moderado y severo?",
    claves: ["normal", "moderado", "severo", "escenarios", "grave", "peor caso"],
    texto:
      "Son tres intensidades del mismo problema. Normal: su mes de siempre. Moderado: el golpe llega a medias. Severo: el peor caso razonable. Para recomendar un préstamo usamos el severo, para que la cuota se pueda pagar aunque le vaya mal.",
    enlaces: [{ href: "/mype/riesgos", label: "Ver los escenarios" }, { href: "/supuestos", label: "Ver los supuestos" }],
    rutas: ["/mype/riesgos"],
  },
  {
    id: "cuanto-pedir",
    pregunta: "¿Cuánto puedo pedir prestado?",
    claves: ["cuanto pedir", "pedir", "prestamo", "credito", "prestado", "monto", "financiamiento", "endeudar", "deuda"],
    texto:
      "En «Préstamo › Cuánto pedir» calculamos el monto más alto cuya cuota podría pagar incluso en el escenario severo. Si no alcanza, se lo decimos claro: «Hoy no conviene pedir». Es una simulación, no una oferta ni aprobación de crédito.",
    enlaces: [{ href: "/mype/financiamiento", label: "Ver cuánto pedir" }],
    rutas: ["/mype/financiamiento"],
  },
  {
    id: "no-conviene",
    pregunta: "¿Por qué dice «Hoy no conviene pedir»?",
    claves: ["no conviene", "no puedo pedir", "rechaz", "por que no", "no me deja"],
    texto:
      "Porque si llega un problema fuerte, a su negocio ya le faltaría dinero; una cuota nueva lo ahogaría más. Revise primero «Consejos» y el «Calendario»: una cuota según su temporada puede cambiar el resultado.",
    enlaces: [{ href: "/mype/asesoramiento", label: "Ver consejos" }, { href: "/mype/calendario", label: "Ver calendario" }],
    rutas: ["/mype/financiamiento"],
  },
  {
    id: "temporada",
    pregunta: "¿Qué es la cuota según temporada?",
    claves: ["temporada", "cuota fija", "fija", "calendario", "estacional", "pagar menos", "meses malos", "cronograma", "diferencia"],
    texto:
      "En vez de pagar lo mismo cada mes, paga poco o nada en los meses de El Niño y más cuando vende más. En el taller de telares (S/ 10,000 a 12 meses, TEA 30 %), la cuota fija es S/ 958; según temporada es S/ 550 en meses medios, S/ 0 de diciembre a marzo y S/ 1,832 en temporada alta. El déficit baja 72 %. Es una simulación: pregunte a su entidad si ofrece ese cronograma.",
    enlaces: [{ href: "/mype/calendario", label: "Ver el calendario" }],
    rutas: ["/mype/calendario"],
  },
  {
    id: "reproducir",
    pregunta: "¿Cómo veo el año mes a mes?",
    claves: ["reproducir", "mes a mes", "ano", "año", "linea de tiempo", "play", "animacion"],
    texto:
      "En el Calendario (y en la portada) pulse «Reproducir»: verá cómo cambia el dinero cada mes. Puede pausar, ir con ‹ ›, cambiar la velocidad (1×, 2×, 4×) o tocar un mes.",
    enlaces: [{ href: "/mype/calendario", label: "Ir al calendario" }],
    rutas: ["/mype/calendario", "/"],
  },
  {
    id: "carpeta",
    pregunta: "¿Qué es «Mi carpeta» en PDF?",
    claves: ["carpeta", "pdf", "pasaporte", "imprimir", "descargar", "reporte", "documento", "banco", "caja", "analista"],
    texto:
      "Es un PDF con su resumen y la lista de lo que suele pedir el analista, para llevar a la caja o al banco. Se arma en su navegador: no hay enlace público ni QR. Es información declarada por usted, no una aprobación de crédito.",
    enlaces: [{ href: "/mype/pasaporte", label: "Ir a Mi carpeta" }],
    rutas: ["/mype/pasaporte"],
  },
  {
    id: "privacidad",
    pregunta: "¿Mis datos están seguros?",
    claves: ["privacidad", "seguro", "seguros datos", "datos personales", "guardan", "envian", "internet", "comparten", "quien ve", "ley", "29733", "borrar"],
    texto:
      "Sus números se calculan en su celular o computadora: no se envían a ningún servidor. Por defecto se borran al cerrar; si quiere, marque «Recordar en este equipo». Puede borrarlos cuando quiera con «Borrar mis datos». Este asistente tampoco envía lo que escribe.",
    enlaces: [{ href: "/mype", label: "Ir a Mi negocio" }],
  },
  {
    id: "ejemplo",
    pregunta: "¿Qué son los ejemplos?",
    claves: ["ejemplo", "ejemplos", "telares", "telar", "cacao", "chocolate", "demo", "mis datos", "esta viendo", "modo"],
    texto:
      "Arriba, en «Está viendo», puede cambiar entre «Ejemplo: Taller de telares», «Ejemplo: Cacao y chocolate» y «Mis datos». El taller de telares es un caso real anonimizado; algunos montos son estimados.",
    enlaces: [{ href: "/mype", label: "Ir a Mi negocio" }],
    rutas: ["/mype"],
  },
  {
    id: "mapa",
    pregunta: "¿Qué muestra el mapa?",
    claves: ["mapa", "distrito", "distritos", "alerta", "alertas", "cusco", "provincia", "senamhi", "clima", "zona"],
    texto:
      "Muestra los 108 distritos de Cusco con un color de alerta. Toque uno para ver su ficha. Importante: por ahora las alertas son de demostración (ficticias); no provienen de SENAMHI, ENFEN ni CENEPRED.",
    enlaces: [{ href: "/estado", label: "Ver el mapa completo" }],
    rutas: ["/", "/estado", "/aliados"],
  },
  {
    id: "chat",
    pregunta: "¿Cómo funciona el chat tipo WhatsApp?",
    claves: ["chat", "whatsapp", "conversacion", "mensaje", "asistente chat"],
    texto:
      "Es una simulación de cómo le llegaría Qullqi Masi por WhatsApp: le avisa de la alerta de su distrito, le pide permiso, le hace 5 preguntas y le da su resultado. Todo pasa en su equipo.",
    enlaces: [{ href: "/mype/asistente", label: "Abrir el chat" }],
    rutas: ["/mype/asistente"],
  },
  {
    id: "seguros",
    pregunta: "¿Me venden un seguro?",
    claves: ["seguro", "seguros", "poliza", "aseguradora", "cobertura"],
    texto:
      "No. En «Si pasa algo › Seguros» le decimos qué seguros podrían servirle, qué preguntar y qué NO suelen cubrir. No vendemos ni contratamos seguros.",
    enlaces: [{ href: "/mype/seguros", label: "Ver seguros" }],
    rutas: ["/mype/seguros"],
  },
  {
    id: "consejos",
    pregunta: "¿Qué hago para mejorar?",
    claves: ["consejo", "consejos", "mejorar", "que hago", "recomendacion", "ayuda", "formalizar", "formalizarme", "ruc", "formalizacion"],
    texto:
      "En «Consejos» verá primero los de su caso (por ejemplo, reserva de caja o prepararse para la temporada baja). En «Formalizarme» tiene los pasos para formalizar su negocio, uno por uno.",
    enlaces: [{ href: "/mype/asesoramiento", label: "Ver consejos" }, { href: "/mype/formalizacion", label: "Formalizarme" }],
    rutas: ["/mype/asesoramiento", "/mype/formalizacion"],
  },
  {
    id: "registro",
    pregunta: "¿Puedo anotar mis ventas y gastos?",
    claves: ["anotar", "registrar", "ventas", "gastos", "movimientos", "control", "diario", "lo que tengo", "balance", "csv", "excel"],
    texto:
      "Sí. En «Mis números» tiene Ventas, Gastos y «Lo que tengo». Lo que anote se queda en su equipo.",
    enlaces: [
      { href: "/mype/ventas", label: "Ventas" },
      { href: "/mype/gastos", label: "Gastos" },
      { href: "/mype/balance", label: "Lo que tengo" },
    ],
    rutas: ["/mype/ventas", "/mype/gastos", "/mype/balance"],
  },
  {
    id: "entidad",
    pregunta: "Soy de una caja o banco, ¿qué veo?",
    claves: ["caja", "banco", "entidad", "financiera", "cooperativa", "cartera", "analista", "prestar", "preaprobacion"],
    texto:
      "En «Para aliados › Entidad financiera» verá una cartera ficticia de 36 negocios evaluados con la misma regla: si en el escenario severo al negocio le faltaría dinero, la preaprobación simulada se bloquea.",
    enlaces: [{ href: "/caja", label: "Vista de la entidad" }, { href: "/aliados", label: "Para aliados" }],
    rutas: ["/caja", "/aliados"],
  },
  {
    id: "estado",
    pregunta: "Soy del gobierno, ¿qué veo?",
    claves: ["gobierno", "estado", "municipalidad", "region", "regional", "autoridad", "priorizar", "politica"],
    texto:
      "En «Para aliados › Estado» verá el mapa por distrito con indicadores: negocios en alerta, déficit en el escenario severo, brecha y cobertura simulada, para saber qué distritos atender primero. Las cifras son de demostración.",
    enlaces: [{ href: "/estado", label: "Vista del Estado" }],
    rutas: ["/estado", "/aliados"],
  },
  {
    id: "credito-real",
    pregunta: "¿Me dan un crédito aquí?",
    claves: ["dan credito", "otorga", "aprueban", "real", "solicitar", "desembolso", "tasa", "interes"],
    texto:
      "No. Qullqi Masi es una demostración: no otorga créditos. Le ayuda a llegar preparado a la caja o al banco, que son quienes evalúan y aprueban.",
    enlaces: [{ href: "/mype/pasaporte", label: "Preparar mi carpeta" }],
  },
  {
    id: "escuchar",
    pregunta: "¿Puedo escuchar en vez de leer?",
    claves: ["escuchar", "voz", "audio", "leer", "no se leer", "hablar", "quechua", "runasimi", "idioma"],
    texto:
      "Sí: toque «Escuchar» y su navegador le lee el texto. La versión en quechua (runasimi) todavía está pendiente de traducción.",
  },
  {
    id: "guia",
    pregunta: "¿Hay una guía de esta pantalla?",
    claves: ["guia", "recorrido", "tutorial", "como se usa", "no entiendo", "ayudame", "explicame", "pantalla"],
    texto: "Sí. Toque «?» arriba o el botón de abajo: le mostramos paso a paso cada parte de esta pantalla.",
  },
  {
    id: "demo",
    pregunta: "¿Hay una demostración rápida?",
    claves: ["demostracion", "demo", "presentar", "jurado", "rapido", "minutos"],
    texto: "Sí: el botón «Demo» de arriba le lleva por 6 pasos en unos 4 minutos.",
    enlaces: [{ href: "/demo", label: "Ver la demostración" }],
  },
];

export function normalizar(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9ñ ]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const VACIAS = new Set(["el", "la", "los", "las", "de", "del", "y", "o", "a", "en", "un", "una", "que", "me", "mi", "mis", "su", "es", "se", "por", "para", "con", "como", "lo", "le", "al", "hay", "puedo", "quiero", "si"]);

/** Devuelve las respuestas ordenadas por parecido con la pregunta (vacío si nada se parece). */
export function buscar(pregunta: string, max = 3): Respuesta[] {
  const q = ` ${normalizar(pregunta)} `;
  const palabras = q.trim().split(" ").filter((p) => p.length > 1 && !VACIAS.has(p));
  if (palabras.length === 0) return [];
  const puntuadas = RESPUESTAS.map((r) => {
    let p = 0;
    for (const c of r.claves) {
      const cn = normalizar(c);
      if (cn.includes(" ")) {
        if (q.includes(` ${cn} `) || q.includes(cn)) p += 3;
      } else if (palabras.some((w) => w === cn || (cn.length >= 5 && (w.startsWith(cn) || cn.startsWith(w)) && w.length >= 4))) {
        p += 2;
      }
    }
    if (palabras.some((w) => normalizar(r.pregunta).split(" ").includes(w) && w.length >= 4)) p += 1;
    return { r, p };
  })
    .filter((x) => x.p >= 2)
    .sort((a, b) => b.p - a.p);
  return puntuadas.slice(0, max).map((x) => x.r);
}

/** Sugerencias para la pantalla actual: primero las de esa ruta. */
export function sugerencias(path: string, n = 4): Respuesta[] {
  const coincide = (r: Respuesta) =>
    (r.rutas ?? []).some((x) => (x === "/" ? path === "/" : x === "/mype" ? path === "/mype" : path.startsWith(x)));
  const propias = RESPUESTAS.filter(coincide);
  const generales = ["que-es", "empezar", "privacidad", "cuanto-pedir", "temporada"].map((id) => RESPUESTAS.find((r) => r.id === id)!);
  const out: Respuesta[] = [];
  for (const r of [...propias, ...generales]) if (!out.includes(r)) out.push(r);
  return out.slice(0, n);
}
