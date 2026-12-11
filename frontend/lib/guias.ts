// Guía (?) de cada vista, al estilo de un recorrido corto: una bienvenida y pocos pasos de una o dos frases.
// Cada paso apunta a un elemento con data-guia="<id>"; si no está en pantalla, el paso se salta.

export type VistaId =
  | "inicio"
  | "mype"
  | "perfil"
  | "dashboard"
  | "ventas"
  | "gastos"
  | "balance"
  | "diagnostico"
  | "riesgos"
  | "financiamiento"
  | "seguros"
  | "pasaporte"
  | "asesoramiento"
  | "formalizacion"
  | "caja"
  | "estado"
  | "validacion"
  | "supuestos"
  | "demo"
  | "asistente"
  | "aliados"
  | "calendario";

export interface PasoGuia {
  id: string;
  titulo: string;
  texto: string;
}

export interface Guia {
  /** Título de la bienvenida (paso 1). */
  titulo: string;
  /** Texto de la bienvenida: una o dos frases. */
  intro: string;
  pasos: PasoGuia[];
}

export const GUIAS: Record<VistaId, Guia> = {
  inicio: {
    titulo: "Bienvenido a Qullqi Masi",
    intro: "Le decimos cuánto aguanta su negocio si pasa algo y cuánto puede pedir. Este recorrido dura 30 segundos.",
    pasos: [
      { id: "hero", titulo: "Empiece aquí", texto: "Toque «Empezar con mi negocio» o mire primero el ejemplo." },
      { id: "mapa-inicio", titulo: "El mapa de Cusco", texto: "Vea el color de su distrito. Toque uno para ver el detalle." },
      { id: "anio", titulo: "Un año en un minuto", texto: "Pulse «Reproducir» o toque un mes: vea cómo cambia el dinero del taller." },
      { id: "negocios", titulo: "Negocios como el suyo", texto: "Cacao, telares y más: cada uno con sus propios golpes." },
      { id: "como", titulo: "4 pasos", texto: "Así funciona, desde su celular." },
    ],
  },
  mype: {
    titulo: "Su resumen",
    intro: "Todo su negocio en una pantalla. Le mostramos dónde mirar.",
    pasos: [
      { id: "modo", titulo: "Ejemplo o su negocio", texto: "Pruebe con un ejemplo real o use sus propios datos." },
      { id: "estado", titulo: "El color", texto: "Verde: bien. Ámbar: cuidado. Rojo: peligro. Toque «Escuchar»." },
      { id: "cuadros", titulo: "Tres números", texto: "Lo que le queda, si aguanta y cuánto puede pedir. Toque uno para ver más." },
      { id: "pasos", titulo: "Su próximo paso", texto: "Una sola cosa para hacer ahora." },
      { id: "avance", titulo: "Su avance", texto: "Complete las 4 metas." },
      { id: "secciones", titulo: "El menú", texto: "Aquí están las 5 secciones." },
    ],
  },
  perfil: {
    titulo: "Mis datos",
    intro: "Solo 5 preguntas. Si no sabe, marque «No sé».",
    pasos: [{ id: "datos", titulo: "Sus 5 datos", texto: "Ventas, gastos, cuota y ahorros. Se guardan solo en su equipo." }],
  },
  dashboard: {
    titulo: "Gráficos",
    intro: "Sus números en dibujos.",
    pasos: [{ id: "kpis", titulo: "Sus números", texto: "Lo que vende, lo que gasta y lo que le queda." }],
  },
  ventas: { titulo: "Ventas", intro: "Anote cada venta. «Usar promedio» actualiza sus 5 datos.", pasos: [] },
  gastos: { titulo: "Gastos", intro: "Anote cada pago. «Usar promedio» actualiza sus 5 datos.", pasos: [] },
  balance: { titulo: "Lo que tengo", intro: "Lo que gana en un mes y lo que vale su negocio.", pasos: [] },
  diagnostico: { titulo: "Por qué este color", intro: "Revisamos 5 cosas. No es una nota del banco.", pasos: [] },
  riesgos: {
    titulo: "¿Y si pasa algo?",
    intro: "Toque un problema y vea si su negocio aguanta.",
    pasos: [
      { id: "riesgos", titulo: "Elija el problema", texto: "Sequía, El Niño, robo… toque uno." },
      { id: "resultado", titulo: "El resultado", texto: "Verde: aguanta. Rojo: cuánto le faltaría." },
      { id: "controles", titulo: "Cambiar números", texto: "Si quiere, ajuste cuánto bajan las ventas." },
    ],
  },
  financiamiento: {
    titulo: "¿Cuánto puedo pedir?",
    intro: "Un monto con una cuota que pueda pagar aunque le vaya mal.",
    pasos: [
      { id: "cuota", titulo: "Su cuota segura", texto: "Lo que puede pagar al mes sin ahogarse." },
      { id: "simulador", titulo: "Pruebe otros montos", texto: "Cambie el monto o el plazo y vea la cuota." },
    ],
  },
  seguros: { titulo: "Seguros", intro: "Antes de contratar, pregunte qué NO cubre. Aquí no se venden seguros.", pasos: [] },
  pasaporte: {
    titulo: "Mi carpeta",
    intro: "Un PDF ordenado para la caja o el banco.",
    pasos: [{ id: "descargar", titulo: "Descargar", texto: "Se hace en su equipo; no se sube a internet." }],
  },
  asesoramiento: { titulo: "Consejos", intro: "Primero los de su caso. Toque uno para ver los pasos.", pasos: [] },
  formalizacion: { titulo: "Formalizarme", intro: "Pasos a su ritmo. Puede usar la plataforma aunque sea informal.", pasos: [] },
  calendario: {
    titulo: "Calendario de pagos",
    intro: "Vea si le alcanza cada mes para la cuota.",
    pasos: [
      { id: "plan", titulo: "Dos formas de pagar", texto: "Cuota fija o según su temporada: compare lo más bajo del año." },
      { id: "meses-calc", titulo: "Mes a mes", texto: "Pulse «Reproducir» y mire el año." },
      { id: "meses", titulo: "Sus meses", texto: "Marque sus meses buenos y sus montos." },
    ],
  },
  asistente: {
    titulo: "Chat",
    intro: "5 preguntas, como en WhatsApp.",
    pasos: [{ id: "chat", titulo: "Responda aquí", texto: "Toque una respuesta o escríbala." }],
  },
  caja: {
    titulo: "Vista de la entidad",
    intro: "36 negocios ficticios evaluados con el mismo cálculo.",
    pasos: [
      { id: "kpis", titulo: "Resumen", texto: "Cómo está la cartera." },
      { id: "filtros", titulo: "Filtros", texto: "Por distrito, sector o resultado." },
      { id: "tabla", titulo: "Cartera", texto: "Toque un negocio para ver su detalle." },
    ],
  },
  estado: {
    titulo: "Vista del gobierno",
    intro: "Mapa de Cusco con datos ficticios por distrito.",
    pasos: [
      { id: "capas", titulo: "Capas", texto: "Elija qué ver en el mapa." },
      { id: "mapa", titulo: "Mapa", texto: "Toque un distrito para ver su ficha." },
    ],
  },
  validacion: {
    titulo: "Validación",
    intro: "Registro de pruebas con empresarios. Use alias, nunca nombres.",
    pasos: [{ id: "formulario", titulo: "Formulario", texto: "Se guarda solo en este navegador." }],
  },
  supuestos: { titulo: "Cómo calculamos", intro: "Supuestos y fórmulas, editables durante la sesión.", pasos: [] },
  aliados: { titulo: "Para aliados", intro: "Vistas para entidades, gobierno, jurado y equipo.", pasos: [] },
  demo: {
    titulo: "Demostración",
    intro: "Seis pasos en menos de 4 minutos. Use las flechas del teclado.",
    pasos: [{ id: "pasos", titulo: "Pasos", texto: "Cada paso muestra una parte real con datos de ejemplo." }],
  },
};

const RUTAS_MYPE: VistaId[] = [
  "perfil",
  "dashboard",
  "ventas",
  "gastos",
  "balance",
  "diagnostico",
  "riesgos",
  "financiamiento",
  "seguros",
  "pasaporte",
  "asesoramiento",
  "formalizacion",
  "asistente",
  "calendario",
];

/** Qué guía corresponde a una ruta. */
export function vistaDeRuta(path: string): VistaId | null {
  if (path === "/") return "inicio";
  if (path === "/mype") return "mype";
  const m = path.match(/^\/mype\/([a-z]+)/);
  if (m) return RUTAS_MYPE.find((v) => v === m[1]) ?? null;
  const top = path.split("/")[1] as VistaId;
  return (["caja", "estado", "validacion", "supuestos", "aliados", "demo"] as VistaId[]).includes(top) ? top : null;
}

/** Vistas donde la guía se abre sola la primera vez. */
export const GUIA_AUTOMATICA: VistaId[] = ["inicio", "mype"];
