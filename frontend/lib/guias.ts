// Contenido del botón de guía (?) de cada vista. Cada paso apunta a un elemento con data-guia="<id>".

export type VistaId = "inicio" | "mype" | "caja" | "estado" | "validacion" | "supuestos" | "demo";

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

export const GUIAS: Record<VistaId, Guia> = {
  inicio: {
    titulo: "Inicio",
    paraQuien: "Jurado, aliados y cualquier persona que conoce Ayni Qullqi por primera vez.",
    intro: "Presenta la propuesta en 3 pasos (Alerta, Prueba y Respaldo) y lleva a cada una de las vistas.",
    pasos: [
      { id: "hero", titulo: "La propuesta", texto: "El problema y la solución en una frase. «Iniciar demo» abre el guion de 6 pasos del pitch." },
      {
        id: "simulador",
        titulo: "Simulador rápido",
        texto: "Mueva el control de la sequía y vea cómo cambian los meses que aguanta la caja de una MYPE de ejemplo y el crédito que podría pagar. Use los botones para cambiar de actividad.",
      },
      { id: "como-funciona", titulo: "Cómo funciona", texto: "Los 3 pasos del servicio y quién usa cada uno: la MYPE, la Caja o el Estado." },
      { id: "vistas", titulo: "Las 3 vistas", texto: "Cada tarjeta abre la pantalla de uno de los actores." },
    ],
  },
  mype: {
    titulo: "Vista MYPE",
    paraQuien: "La micro o pequeña empresa, desde su celular.",
    intro:
      "Simula el WhatsApp que recibe la MYPE cuando su distrito entra en alerta y la prueba de estrés con sus 5 datos. Todo se calcula en este navegador.",
    pasos: [
      { id: "idioma", titulo: "Idioma", texto: "Cambia el chat entre español y runasimi. Los textos en quechua los valida el líder del equipo." },
      { id: "acciones", titulo: "Atajos", texto: "«MYPE de ejemplo» carga datos de prueba. «Reiniciar chat» vuelve a enviar la alerta." },
      {
        id: "chat",
        titulo: "Chat tipo WhatsApp",
        texto: "Llega la alerta oficial con nota de voz. La MYPE acepta el uso de sus datos (Ley 29733), escribe sus 5 datos y recibe su resultado y opciones: activar la preaprobación, ver compradores o descargar su informe.",
      },
      {
        id: "datos",
        titulo: "Los 5 datos",
        texto: "Ventas, costos variables, gastos fijos, cuota actual y ahorros. Escriba un número o mueva el deslizador: los resultados cambian al instante, sin botón de calcular.",
      },
      {
        id: "escenarios",
        titulo: "Semáforo de 3 escenarios",
        texto: "Año normal, sequía moderada y sequía fuerte. Cada tarjeta dice cuánto le queda a la MYPE, cuántos meses aguanta su caja y qué cuota nueva podría pagar. Toque una tarjeta para resaltarla en el gráfico. El ícono ⓘ muestra el supuesto y la fuente.",
      },
      {
        id: "recomendacion",
        titulo: "Recomendación",
        texto: "Verde: crédito pagable incluso con sequía fuerte. Ámbar: venta anticipada más un crédito puente. Rojo: no se recomienda crédito, sino reprogramación y venta anticipada.",
      },
      {
        id: "plazo",
        titulo: "Simulador de plazo",
        texto: "Pruebe otros plazos para el mismo monto y vea si la cuota sigue siendo pagable con sequía fuerte.",
      },
      {
        id: "grafico",
        titulo: "¿Cuánto dura su caja?",
        texto: "El saldo de caja mes a mes en cada escenario. Active o desactive el crédito para comparar. Si una línea cruza el cero, la caja se agota ese mes.",
      },
      { id: "informe", titulo: "Informe PDF", texto: "Descarga un informe en lenguaje sencillo con los datos, los escenarios, los supuestos y las fuentes." },
      { id: "privacidad", titulo: "Privacidad", texto: "Los datos solo existen en este navegador. Este botón los borra por completo." },
    ],
  },
  caja: {
    titulo: "Vista Caja",
    paraQuien: "El asesor de negocios de la Caja o de la cooperativa.",
    intro:
      "Muestra la cartera evaluada con la prueba de estrés, según el mes de alerta elegido. Desde aquí se preaprueban créditos de emergencia con la garantía del DU 015-2026.",
    pasos: [
      { id: "mes", titulo: "Mes de alerta", texto: "Cambia el nivel de alerta de los distritos. Toda la cartera se vuelve a evaluar." },
      {
        id: "kpis",
        titulo: "Indicadores",
        texto: "Clientes en distritos rojos, preaprobados, monto preaprobado y la mora evitada estimada (un supuesto que se ajusta en «Supuestos»).",
      },
      {
        id: "distribucion",
        titulo: "Distribución del semáforo",
        texto: "Qué parte de la cartera puede pagar un crédito (verde), cuál solo con cambios (ámbar) y a cuál no se le debe prestar (rojo). Toque un segmento para filtrar.",
      },
      { id: "masivo", titulo: "Preaprobación masiva", texto: "Preaprueba de una vez a todos los clientes en verde que siguen pendientes." },
      { id: "filtros", titulo: "Búsqueda y filtros", texto: "Busque por nombre o filtre por provincia, distrito y semáforo." },
      {
        id: "tabla",
        titulo: "Cartera",
        texto: "Ordene tocando los encabezados. La MYPE cargada en la vista MYPE aparece arriba como «NUEVA». Toque una fila para abrir su detalle y preaprobar.",
      },
    ],
  },
  estado: {
    titulo: "Vista Estado",
    paraQuien: "Ministerio de la Producción, Gobierno Regional y Gerencia Regional de Producción.",
    intro: "Muestra, distrito por distrito, cuántas MYPE están en riesgo y cuántas ya tienen respaldo, y cómo avanza la sequía.",
    pasos: [
      {
        id: "kpis",
        titulo: "Indicadores",
        texto: "MYPE en riesgo, MYPE con respaldo, porcentaje de cobertura y garantía estatal movilizada.",
      },
      {
        id: "tiempo",
        titulo: "Línea de tiempo",
        texto: "Pulse ▶ para ver el avance de la sequía de noviembre a enero, o elija un mes.",
      },
      {
        id: "mapa",
        titulo: "Mapa de Cusco",
        texto: "Distritos coloreados según su alerta. Pase el cursor para ver el detalle y haga clic en un distrito para abrir su ficha.",
      },
      { id: "distrito", titulo: "Ficha del distrito", texto: "Nivel de alerta en los 3 meses y las MYPE de la cartera en ese distrito." },
      { id: "provincias", titulo: "Ranking de provincias", texto: "Qué parte de los distritos de cada provincia está en alerta roja o ámbar. Toque una provincia para resaltarla." },
    ],
  },
  validacion: {
    titulo: "Registro de validación",
    paraQuien: "El equipo, durante la fase 3 del hackathon.",
    intro: "Registra lo que dijeron las 2 MYPE de la mesa al usar el prototipo. Sirve como evidencia de viabilidad para el jurado.",
    pasos: [
      { id: "formulario", titulo: "Formulario", texto: "Llene una ficha por MYPE: problema confirmado, comprensión del resultado, uso de la alerta y crédito." },
      { id: "resumen", titulo: "Resumen", texto: "Promedios y porcentajes que se calculan automáticamente con todas las fichas." },
      { id: "exportar", titulo: "Exportar", texto: "Descargue el registro en CSV o imprímalo como PDF para el entregable." },
      { id: "registros", titulo: "Registros", texto: "Todas las fichas guardadas en este navegador." },
    ],
  },
  supuestos: {
    titulo: "Supuestos y fuentes",
    paraQuien: "El contador del equipo y los evaluadores técnicos.",
    intro: "Todos los números del motor son editables. Cada cambio recalcula al instante todas las vistas.",
    pasos: [
      { id: "caidas", titulo: "Caída de ventas", texto: "Cuánto caen las ventas por sector en cada escenario y cuánto suben los costos." },
      { id: "credito", titulo: "Crédito y semáforo", texto: "TEA, factor de seguridad, plazos, topes, meses de gracia y garantías." },
      { id: "fuentes", titulo: "Fuentes", texto: "Las fuentes oficiales en que se basan los supuestos, con las fórmulas del motor." },
      { id: "restablecer", titulo: "Restablecer", texto: "Devuelve todos los valores a los supuestos base." },
    ],
  },
  demo: {
    titulo: "Modo presentación",
    paraQuien: "El equipo, durante el pitch de 5 minutos.",
    intro: "Recorre el guion de 6 pasos con los datos ya cargados. Use las flechas ← → del teclado o los botones.",
    pasos: [
      { id: "pasos", titulo: "Pasos del guion", texto: "Cada número abre un paso. El color indica cuáles ya pasaron." },
      { id: "quien", titulo: "Quién habla", texto: "Qué integrante presenta cada paso y su frase clave." },
      { id: "controles", titulo: "Controles", texto: "Pantalla completa, reiniciar la demo y avanzar o retroceder." },
      { id: "escena", titulo: "Escena", texto: "La vista correspondiente al paso, lista para mostrar en vivo." },
    ],
  },
};
