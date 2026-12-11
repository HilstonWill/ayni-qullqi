// Contenido del botón de guía (?) de cada vista. Cada paso apunta a un elemento con data-guia="<id>"
// (si el elemento no existe en pantalla, el paso se muestra sin resaltar).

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
  titulo: string;
  intro: string;
  paraQuien: string;
  pasos: PasoGuia[];
}

const MYPE = "La micro o pequeña empresa (formal o informal), desde su celular o computadora.";

export const GUIAS: Record<VistaId, Guia> = {
  inicio: {
    titulo: "Inicio",
    paraQuien: "Jurado, aliados y cualquier persona que conoce Ayni Qullqi por primera vez.",
    intro: "Presenta la propuesta para los tres perfiles (MYPE, entidad financiera y Estado) y lleva a la demostración guiada.",
    pasos: [
      { id: "hero", titulo: "La propuesta", texto: "Qué hace Ayni Qullqi y el botón «Iniciar demo» (6 pasos, menos de 4 minutos)." },
      { id: "perfiles", titulo: "Tres perfiles", texto: "Cada tarjeta abre la vista de uno de los actores." },
      { id: "privacidad", titulo: "Privacidad", texto: "Modo demostración con datos ficticios y modo privado que no envía nada a servidores." },
    ],
  },
  mype: {
    titulo: "Mi negocio",
    paraQuien: MYPE,
    intro: "Resumen en palabras simples: cómo está su negocio, cuánto aguanta si pasa algo y cuánto puede pedir.",
    pasos: [
      { id: "modo", titulo: "Ejemplo o mis datos", texto: "«Negocio de ejemplo» usa datos inventados. «Mi negocio» guarda sus datos solo en su equipo." },
      { id: "secciones", titulo: "Menú", texto: "Siete secciones: resumen, datos, cuentas, riesgos, financiamiento, carpeta y consejos." },
      { id: "estado", titulo: "Cómo está", texto: "Verde: bien. Ámbar: necesita atención. Rojo: en riesgo." },
      { id: "pasos", titulo: "Qué hacer", texto: "Los tres pasos más importantes para su caso." },
    ],
  },
  perfil: {
    titulo: "Mi perfil",
    paraQuien: MYPE,
    intro: "Datos del negocio y los 5 datos financieros. Los opcionales mejoran el diagnóstico; ser informal no penaliza.",
    pasos: [
      { id: "datos", titulo: "Cinco datos", texto: "Ventas, costos variables, fijos, cuota y caja. «No sé» deja el dato vacío." },
      { id: "sensibles", titulo: "Riesgos sensibles", texto: "Extorsión o robo solo se incluyen en el PDF si usted lo autoriza." },
    ],
  },
  dashboard: {
    titulo: "Resumen",
    paraQuien: MYPE,
    intro: "Indicadores clave, comparación por escenario y movimientos registrados por mes.",
    pasos: [{ id: "kpis", titulo: "Indicadores", texto: "Flujo, autonomía, brecha y semáforo del escenario severo." }],
  },
  ventas: {
    titulo: "Ventas",
    paraQuien: MYPE,
    intro: "Registro de ventas. «Usar promedio» reemplaza (no suma) las ventas declaradas por el promedio mensual registrado.",
    pasos: [{ id: "movimientos", titulo: "Registro", texto: "Agregue, filtre, exporte a CSV o elimine con confirmación." }],
  },
  gastos: {
    titulo: "Gastos",
    paraQuien: MYPE,
    intro: "Registro de gastos fijos y variables. El promedio puede reemplazar los costos declarados.",
    pasos: [{ id: "movimientos", titulo: "Registro", texto: "Clasifique cada gasto como fijo o variable." }],
  },
  balance: {
    titulo: "Balance estimado",
    paraQuien: MYPE,
    intro: "Separa el flujo del mes de la posición patrimonial estimada. No es un libro contable ni registro SUNAT.",
    pasos: [],
  },
  diagnostico: {
    titulo: "Diagnóstico",
    paraQuien: MYPE,
    intro: "Semáforo con cinco factores explicados: liquidez, flujo, cobertura de deuda, registros y preparación.",
    pasos: [],
  },
  riesgos: {
    titulo: "Prueba de estrés",
    paraQuien: MYPE,
    intro: "Elija un riesgo y ajuste caída, alza, días sin operar, pérdida y duración. Todo se recalcula al instante.",
    pasos: [{ id: "controles", titulo: "Parámetros", texto: "Edite el escenario moderado o severo; «Restaurar supuestos» vuelve a los valores por defecto." }],
  },
  financiamiento: {
    titulo: "Financiamiento",
    paraQuien: MYPE,
    intro: "Ruta según capacidad de pago en el escenario severo, simulador de crédito con cronograma y opciones referenciales.",
    pasos: [{ id: "simulador", titulo: "Simulador", texto: "Cambie monto, TEA, plazo y gracia. La gracia total capitaliza intereses." }],
  },
  seguros: { titulo: "Seguros", paraQuien: MYPE, intro: "Orientación: exclusiones frecuentes y preguntas para la aseguradora. No se venden seguros.", pasos: [] },
  pasaporte: {
    titulo: "Pasaporte financiero",
    paraQuien: MYPE,
    intro: "PDF generado en el navegador, sin URL pública ni QR. Útil para conversar con una entidad.",
    pasos: [{ id: "descargar", titulo: "Descargar", texto: "Genera el PDF localmente. «Imprimir» usa el diálogo del navegador." }],
  },
  asesoramiento: { titulo: "Consejos", paraQuien: MYPE, intro: "Recomendaciones con reglas fijas a partir de sus datos, más temas de gestión.", pasos: [] },
  formalizacion: { titulo: "Formalización", paraQuien: MYPE, intro: "Lista progresiva de pasos. No realiza trámites reales.", pasos: [] },
  caja: {
    titulo: "Vista de la entidad financiera",
    paraQuien: "Asesores y analistas de una entidad financiera (simulada).",
    intro: "36 clientes ficticios evaluados con el mismo motor. Preaprobación y reprogramación simuladas.",
    pasos: [
      { id: "mes", titulo: "Período", texto: "Cambia el nivel de alerta ficticio y, con él, la gracia demo." },
      { id: "kpis", titulo: "Indicadores", texto: "Resumen de la cartera y de las acciones simuladas." },
      { id: "filtros", titulo: "Filtros", texto: "Por distrito, sector, nivel de alerta o resultado." },
      { id: "tabla", titulo: "Cartera", texto: "Haga clic en un cliente para ver escenarios, pasaporte ficticio y acciones." },
    ],
  },
  estado: {
    titulo: "Vista del Estado",
    paraQuien: "Gobierno regional, Produce u otras entidades públicas (simulado).",
    intro: "Mapa de distritos con capas: alerta ficticia, vulnerabilidad, brecha y cobertura simulada.",
    pasos: [
      { id: "kpis", titulo: "Indicadores", texto: "Derivados de la cartera ficticia; la cobertura muestra su denominador." },
      { id: "capas", titulo: "Capas", texto: "Cambie la capa o enfoque una provincia." },
      { id: "mapa", titulo: "Mapa", texto: "Pase el cursor para ver el detalle; haga clic para fijar la ficha." },
    ],
  },
  validacion: {
    titulo: "Validación",
    paraQuien: "El equipo, durante la prueba con MYPE en la mesa.",
    intro: "Registro estructurado sin respuestas precargadas. Se guarda en este navegador y se exporta a CSV o PDF.",
    pasos: [{ id: "formulario", titulo: "Formulario", texto: "Use alias, nunca nombres ni datos personales." }],
  },
  supuestos: {
    titulo: "Supuestos",
    paraQuien: "Jurado y equipos técnicos.",
    intro: "Parámetros editables durante la sesión, metodología y fuentes con su estado de verificación.",
    pasos: [],
  },
  asistente: {
    titulo: "Asistente",
    paraQuien: "El empresario.",
    intro: "Chat tipo WhatsApp que pide 5 datos. Puede responder «no sé».",
    pasos: [{ id: "chat", titulo: "Chat", texto: "Responda las preguntas; al final verá su resultado." }],
  },
  calendario: {
    titulo: "Calendario de pagos",
    paraQuien: "El empresario con temporada alta y baja (turismo, cosecha, textiles).",
    intro: "Muestra mes a mes si su negocio alcanza para la cuota, según sus meses buenos y malos.",
    pasos: [
      { id: "meses", titulo: "Marque sus meses buenos", texto: "Toque los meses en que vende más. Los demás se toman como temporada baja." },
      { id: "ventas", titulo: "Cuánto vende en cada temporada", texto: "Si no sabe, déjelo vacío: usamos su mes normal." },
      { id: "meses-calc", titulo: "Mes a mes", texto: "En rojo, los meses en que no alcanzaría para pagar todo." },
      { id: "plan", titulo: "Qué pedir y cuánto guardar", texto: "Le decimos cuánto guardar en temporada alta y en qué meses pedir gracia o una cuota menor." },
    ],
  },
  aliados: {
    titulo: "Para aliados",
    paraQuien: "Entidades financieras, gobierno, jurado y equipo.",
    intro: "Accesos a las vistas que no son del empresario.",
    pasos: [],
  },
  demo: {
    titulo: "Demostración guiada",
    paraQuien: "Quien presenta el pitch.",
    intro: "Seis pasos en menos de 4 minutos. Use las flechas del teclado para avanzar o retroceder.",
    pasos: [{ id: "pasos", titulo: "Pasos", texto: "Cada paso muestra una parte real de la aplicación con datos ficticios." }],
  },
};
