# Decisiones de implementación

Lo que la especificación no definía, o donde hubo que elegir. Se tomó la opción más simple.

## Arquitectura
1. **Frontend y backend separados** (pedido del equipo): `frontend/` en Vercel y `backend/` en Render. La especificación pedía una sola app Next.js; se mantuvo Next.js para el frontend y se movió la API a Express.
2. **El motor corre en los dos lados.** La fuente de verdad es `backend/src/engine`. `scripts/sync-shared.mjs` lo copia a `frontend/lib/engine` (y los JSON a `frontend/data`). Así, el cálculo de la MYPE ocurre en el navegador (privacidad, recálculo < 100 ms y modo sin internet), y el backend lo ofrece como servicio (`POST /api/stress`) para el relato de integración con la Caja.
3. **Los datos de la MYPE nunca van al backend.** El frontend solo hace `GET` de datos de referencia. Las validaciones, las preaprobaciones y los supuestos editados se guardan en localStorage.
4. **Si el backend falla**, el frontend usa sus copias locales sin mostrar errores (indicador API/Local).
5. `/api/alerts` también existe en el frontend como fachada: reenvía al backend o responde con el JSON local.

## Motor financiero
6. **Contradicción en la especificación sobre el ámbar.** La 7.3 dice que en ámbar se ofrece un "crédito menor o a mayor plazo", pero el test de la 7.4 y el criterio 13 dicen que una MYPE con flujo fuerte negativo **no** recibe crédito. Solución: en ámbar, `tipo = "venta_anticipada"` (recomendación principal) y además se calcula un `creditoAlternativo` (crédito puente) con la cuota máxima del escenario moderado y a `plazoMesesAmbar` = 18 meses. La Caja puede preaprobarlo, rotulado como "puente".
7. **Verde** exige que el monto sea ≥ `montoMinimo` (S/ 500) y que el flujo fuerte después de la cuota nueva siga ≥ 0 (se verifica de forma explícita).
8. **Rojo:** `tipo = "reprogramacion"` si la MYPE ya paga una cuota y `"venta_anticipada"` si no. Monto 0.
9. **Nivel por escenario** (no estaba definido): verde si el flujo libre ≥ 0; ámbar si es negativo, pero la caja aguanta ≥ 6 meses (`mesesAlertaCaja`); rojo si se agota antes.
10. **Tope sin historial:** si `ultimoCreditoMonto` es 0 o falta, el tope es `topeSinHistorial` = S/ 3,000 (supuesto).
11. **Gracia > plazo:** la gracia se limita a `plazo − 1`.
12. Los costos variables ajustados (`cv × (1 + alza)`) no se limitan a 100 %: si pasan de 100 %, el margen sale negativo, que es lo correcto.
13. **Mora evitada estimada** = Σ (último crédito de cada cliente respaldado × 12 %). Es un supuesto editable con referencia al BCRP (El Niño 1997-98). Hay que reemplazarlo con datos de la Caja.
14. **Garantía DU 015-2026:** 95 % para los sectores agro (alpaca_fibra, agrícola, agroindustria), según la especificación. Para otros sectores se usó 80 % como **supuesto a verificar** en el texto del decreto.

## Datos
15. **GeoJSON:** se usó `peru_distrital_simple.geojson` de [juaneladio/peru-geojson](https://github.com/juaneladio/peru-geojson) (INEI), filtrado a Cusco y redondeado a 4 decimales (49 KB). Tiene **108 distritos**: la delimitación es anterior a la creación de los distritos más recientes (Cusco tiene hoy 116). La cifra "95 de 116" del pitch viene de CENEPRED y se muestra aparte, rotulada.
16. `alerts.json` se generó con `scripts/generar_datos_demo.py` (semilla fija 2026). Hay mayoría de rojos en Canchis, Espinar, Chumbivilcas, Canas y Quispicanchi, y menos exposición en La Convención (selva alta). En enero, 99 de 108 distritos están en ámbar o rojo.
17. La cartera tiene 36 clientes con nombres evidentemente ficticios ("Alpacas Ejemplo Sicuani 01"…). Al evaluarla con los supuestos base quedan 9 verdes, 15 ámbar y 12 rojos.
18. En `sources.json` no se inventaron fechas ni URL exactas: se pusieron los portales institucionales y la nota "verificar antes del pitch".

## Interfaz
19. **shadcn/ui:** los componentes (`components/ui`) se escribieron a mano con el mismo patrón (cva + tailwind-merge), sin la CLI ni Radix, para reducir dependencias y que funcione sin internet. Se pueden reemplazar por los oficiales sin cambiar las vistas.
20. **Quechua:** no se inventó. Todos los textos en runasimi muestran el español entre corchetes y llevan la marca `// QU: revisar con el líder del equipo` en `lib/chat/script.ts`.
21. **Audio:** si faltan `public/audio/alerta-*.mp3`, la burbuja muestra el aviso "Audio pendiente de grabar".
22. **PDF:** `@react-pdf/renderer` con `import()` dinámico al hacer clic. Si falla, se usa `window.print()`. El PDF de `/validacion` usa `window.print()` con CSS de impresión.
23. **Hidratación:** el estado persistido se rehidrata en el cliente (`skipHydration` + `rehydrate()` en `Providers`) para evitar diferencias con el HTML del servidor.
24. La preaprobación desde el chat de la MYPE ("Activar mi preaprobación") registra directamente el estado "preaprobado" (simulado), que se ve en el tablero de la Caja como NUEVA. La Caja también puede preaprobar desde el panel lateral.
25. Fuentes: Inter (texto) y Baloo 2 (títulos), con `next/font`. Requieren internet **al compilar**, no al usar la app.

## Rediseño visual (v2)
26. **Identidad:** franja de aguayo (textil andino) como firma, en la barra superior, la portada y el pie de página. Fondo blanco, verde andino profundo en las bandas, terracota como acento y tipografías Sora (títulos) e Inter (texto). El ícono (gota con moneda) está en `app/icon.svg`, `app/favicon.ico` y `app/apple-icon.png`.
27. **Semáforo validado** con el script de la skill dataviz (`validate_palette.js`). El original (#16A34A / #D97706 / #DC2626) fallaba la separación rojo-ámbar (ΔE 14.4 < 15). El nuevo, #15803D / #E39B0B / #B42318, pasa todas las pruebas. El ámbar tiene poco contraste sobre blanco, así que siempre va con etiqueta directa, ícono y texto (nunca solo color).
28. **Gráficos** según las reglas de dataviz: líneas de 2 px, cuadrícula fina y sólida, etiquetas directas al final de cada línea, leyenda, tooltip con cruz y un solo eje.
29. **Guía (?) en cada vista** (`components/guia/Guia.tsx`, contenido en `lib/guias.ts`): un panel que explica cada componente y un recorrido guiado que resalta en pantalla los elementos marcados con `data-guia`.
30. **Interactividad:** simulador en la portada; deslizadores en los 5 datos; tarjetas de escenario que resaltan su línea en el gráfico; interruptor con o sin crédito; simulador de plazo; en la Caja, barra de distribución que filtra, búsqueda, columnas ordenables y preaprobación masiva; en el Estado, línea de tiempo con reproducción, ficha de distrito al hacer clic y ranking de provincias que resalta el mapa; resumen automático en Validación.
