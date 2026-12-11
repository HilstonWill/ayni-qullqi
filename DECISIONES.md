# Decisiones de implementación (v2.0)

Registro de lo que el prompt maestro no definía, o donde hubo que elegir. Se tomó la opción más simple y prudente. Las decisiones de la v1 que ya no aplican se reemplazaron.

## Arquitectura
1. **npm workspaces con un solo lockfile.** Hay tres paquetes: `packages/financial-engine`, `backend` y `frontend`. Se eliminaron los lockfiles por paquete y `scripts/sync-shared.mjs`, que copiaba el motor.
2. **Motor compartido compilado a CommonJS** (`dist/` con `.d.ts`). Next lo consume como dependencia normal, sin `transpilePackages`. Los fixtures JSON viven en el motor (`src/fixtures`) y se copian a `dist/fixtures`. Hay una sola fuente de verdad para API y web.
3. **El cálculo de la MYPE ocurre siempre en el navegador.** La API no recibe datos de la MYPE. Los endpoints `/financial/*` aceptan solo `clienteId` de fixtures (esquemas estrictos; los campos extra dan 422).
4. **Sesiones demo en memoria** con token aleatorio (`X-Session-Token`), TTL y un número máximo de sesiones (se expulsa la más antigua). Con un token inválido, las peticiones GET dan 401, para no mezclar estados. Sin base de datos: el reinicio de Render borra las decisiones simuladas, y es aceptable para una demo.
5. **Modo local de respaldo.** Si `/health` no responde en 20 s, el frontend calcula la cartera con el motor local. Las acciones simuladas hechas sin conexión quedan como pendientes. Al reconectar se reenvían **solo** decisiones de fixtures (`C###`), nunca datos privados. Un 409 descarta la decisión local.
6. **Si hay supuestos editados**, la Caja y el Estado se calculan en local (la API usa los supuestos base), y se muestra el origen en pantalla.

## Motor financiero
7. **Aritmética con Decimal.js** (clon propio, precisión 40). La API serializa los montos como texto con 2 decimales (`importe()`); los valores no finitos se serializan como `null`.
8. **Escenarios:** `normal`, `moderado` y `severo`. Se aceptan los alias `moderada` y `fuerte`. factorOperación = max(0, (30 − días)/30). El shock dura `duracionMeses` y después vuelve el flujo normal. La pérdida extraordinaria se aplica una sola vez, en `mesPerdida` (0 = inmediata).
9. **Brecha** = max(0, −saldo mínimo), incluyendo el saldo justo después de una pérdida inmediata. **Autonomía** = meses hasta que la caja (tras la pérdida inmediata) se agota; es `null` si no se agota.
10. **Nivel por escenario:** verde si flujo ≥ 0 y brecha = 0; rojo si flujo < 0 y brecha > 0; ámbar en los demás casos.
11. **Diagnóstico:** rojo si algún factor es crítico, ámbar si alguno está en alerta, verde en otro caso, e «incompleto» si falta un dato esencial. La informalidad no penaliza; «desconocido» no penaliza. Un «No» explícito en registros o preparación da ámbar.
12. **Financiamiento:**
    - Flujo severo negativo → `no_recomendado`, con alternativa de reprogramación (si hay cuota) o de recuperación.
    - Flujo nulo o capacidad insuficiente → `fortalecimiento`.
    - Sin historial crediticio → `evaluacion_adicional`, con monto `null` (no se inventa un tope).
    - En los demás casos: principal = VP(capacidad) / (1+i)^gracia, con tope = min(50 % del último crédito, S/ 10 000), redondeado a la centena hacia abajo.
    - `credito_sugerido` exige tres verificaciones: cuota ≤ objetivo; flujo severo − cuota ≥ 0; caja proyectada con la cuota nueva nunca < 0.
13. **El desembolso no se suma** a la caja en esa última verificación (criterio conservador).
14. **Gracia demo por nivel de alerta ficticio:** 0, 1 o 2 meses. Durante la gracia total los intereses se capitalizan. La última cuota del cronograma se ajusta para que el saldo final sea 0.
15. **Riesgos:** El Niño y sequía usan las caídas por sector de la v1. Los otros 11 riesgos tienen presets rotulados como supuestos. Extorsión y robo son «sensibles»: no se incluyen en el PDF sin consentimiento, y las reglas derivan a canales oficiales (Policía, línea 105) sin prometer cobertura.

## Datos
16. **Cartera:** 36 clientes ficticios. Se diversificaron sectores y campos (formalización, registros, seguro, plan de continuidad, riesgo principal) con `scripts/diversificar_cartera.py` (semilla 2026). Resultado con supuestos base: 14 créditos sugeridos, 21 no recomendados y 1 fortalecimiento.
17. **Alertas:** se reestructuraron a `niveles` por período (2026-11, 2026-12, 2027-01), con `esDemo: true` y la fuente «DEMO: niveles ficticios». No se atribuyen a SENAMHI, ENFEN ni CENEPRED.
18. **Compradores:** se eliminaron los teléfonos ficticios; el campo `contacto` dice «Sin contacto: comprador ficticio».
19. **Fuentes:** todas figuran con `estadoVerificacion: "pendiente"` y `fechaVerificacion: null`. No se afirman porcentajes ni la vigencia del DU 015-2026, ni cifras de CENEPRED, sin comprobarlos en una fuente oficial.
20. **GeoJSON:** 108 distritos de Cusco, del repositorio juaneladio/peru-geojson (licencia MPL-2.0, confirmada con la API de GitHub). La delimitación es anterior a los distritos más recientes. El mapa no usa mosaicos externos: fondo liso que funciona sin internet.

## Interfaz
21. **Dos modos.** En «demostración», la MYPE es ficticia y se persiste. En «privado», los datos quedan en memoria y solo se guardan en localStorage si el usuario marca «Guardar en este dispositivo». Se pueden borrar todos con confirmación.
22. **Validación:** registros en localStorage, sin respuestas precargadas, alias en lugar de nombres. Se exporta a CSV con protección contra inyección de fórmulas, y a PDF con `window.print()`.
23. **Pasaporte:** PDF con `@react-pdf/renderer`, cargado bajo demanda. Usa un código local aleatorio (`AQ-XXXX-XXXX`), sin URL pública ni QR. Si falla, se usa `window.print()`. Se quitó el sello de verificación del marco de teléfono para no sugerir un aval real.
24. **Quechua:** no se inventaron traducciones. Se muestra el español entre corchetes y la etiqueta «traducción pendiente».
25. **Seguridad del frontend:** cabeceras `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` y `Permissions-Policy`, y `fetch` con `credentials: "omit"`. No hay claves en variables `NEXT_PUBLIC_`. Se eliminó la ruta `app/api/alerts` del frontend.

## Dependencias
26. Se actualizó a **Next 16, React 19.3, Express 5, Zod 4 y Vitest 5** porque `npm audit` reportaba vulnerabilidades críticas en Next 14, Vitest 2 y Zod 3. Tras la actualización, el resultado es 0 vulnerabilidades.
27. **recharts 2.15, tailwind 3.4 y lucide-react 0.468 se mantienen** en esas versiones a propósito: sus versiones mayores cambian las API sin aportar valor al MVP.
28. `@types/node` está fijado en ^22 por requisito de pares de Vitest 5 y para coincidir con Node 22.

## Simplificación para el empresario (v2.1)
29. **El empresario es el usuario principal.** El menú de la MYPE pasó de 13 pestañas a 7 secciones con nombres simples; las sub-páginas solo aparecen dentro de su sección. La barra superior muestra solo «Mi negocio», «Para aliados» y «Demo». Las vistas de entidad financiera, Estado, validación y supuestos se movieron a `/aliados` (no se eliminaron: sirven para el pitch).
30. **`/mype` es un resumen en palabras** (estado, 3 tarjetas, 3 pasos). El chat pasó a `/mype/asistente`. Los controles avanzados de riesgo, el simulador y el catálogo completo quedan plegados.
31. **Notas de campo incorporadas:** rango de microempresa S/ 300–20 000 (`montoMinimo`, `topeMaximo`); riesgos nuevos (alza de combustible, falta de proveedor, baja del turismo, problema familiar o de salud, este último tratado como sensible); guía «¿No puede pagar su cuota?» (reprogramación, gracia, refinanciamiento) ; garante, socios y temporada alta en el perfil y el PDF; lista de lo que suele pedir el analista; consejos de marketing digital, temporada y proveedor alterno. Los presets de los riesgos nuevos son supuestos de demostración.
32. **Paleta azul financiero** (marino, azul, acento turquesa) y retiro de la franja de aguayo, a pedido del usuario. El semáforo verde/ámbar/rojo se mantiene solo para riesgo.

## Notas de campo, segunda ronda (v2.2)
33. **Calendario de pagos** (`/mype/calendario`): el empresario marca sus meses de temporada alta y cuánto vende en alta y en baja; se calcula mes a mes lo que le queda con la cuota simulada, cuánto guardar en los meses buenos y en qué meses pedir gracia o cuotas menores. Sin datos por temporada usa el mes normal: no se inventan porcentajes estacionales.
34. **«Sus datos son suyos»**: exportar e importar una copia JSON local de los datos (base de portabilidad tipo Open Finance). No hay conexión con entidades: Open Finance real queda fuera de alcance.
35. **Sequía y riego**: regla nueva que pide calcular el costo del riego de emergencia y consultar por riego tecnificado; actividad agrícola rotulada con cacao, café, cítricos y frutales.
36. **Consejos nuevos**: crecer (comercio → servicio → producción), uso del celular y apoyos (PROCOMPITE, COREMYPE) con aviso de verificar requisitos en la fuente oficial. No se citan montos ni plazos de programas.
37. **Dominio `qullqi-masi`**: web en `qullqi-masi.vercel.app` y API en `qullqi-masi.onrender.com` (servicio nuevo, porque Render no permite cambiar el subdominio). El repositorio pasó a `HilstonWill/qullqi-masi` y el proyecto de Vercel a `qullqi-masi`. El servicio antiguo de Render se suspendió y el dominio antiguo de la web redirige al nuevo; CORS acepta solo `qullqi-masi.vercel.app`.

38. **Ejemplos con casos reales anonimizados**: el modo ejemplo ofrece el taller de telares (datos dados por el fabricante, sin nombre ni marca; lo que no dio se marca como estimado: precio medio S/ 2,500, 2 telares en temporada baja, 65 % de costos, S/ 1,200 de gasto familiar, S/ 2,000 de ahorro) y una planta de cacao y chocolate con sus problemas reales y montos estimados. El ejemplo ficticio de alpacas se retiró.
39. **Cuota fija frente a cuota según temporada**: el calendario simula 12 meses desde el fin de la temporada alta. La cuota por temporada es S/ 0 en los meses del golpe, una cuota menor en temporada baja y el resto en temporada alta, con el mismo valor presente del préstamo a la misma TEA. El Niño se modela de diciembre a marzo con ventas −30 % y costos variables +10 %. Con los datos del taller reproduce las notas de campo: cuota fija de S/ 958 y peor saldo de −S/ 6,457; por temporada, S/ 550 / S/ 0 / S/ 1,832 y −S/ 1,810. También se dice lo que la cuota no resuelve: en El Niño el negocio pierde aun sin deuda.
40. **Reproducción interactiva del año** (portada y calendario): escenas mes a mes con reproducir, pausa, flechas, velocidad 1×/2×/4× y línea de tiempo.
41. **Guía «?» en el menú**: recorrido corto con bienvenida, barra de progreso y resaltado de cada parte; se abre sola la primera vez en la portada y en el resumen. Se quitó el panel lateral con texto.
42. **«No sé» que ayuda**: cada pregunta dice por qué se pregunta y trae un ejemplo real; «No sé» ofrece una cuenta sencilla (cantidad × precio, suma de gastos) u opciones aproximadas. Si se deja vacío, el dato sigue sin reemplazarse por cero.
43. **Menos texto**: consejos con título y primer paso (el resto en «Ver pasos»), préstamo con una frase grande y el porqué plegado, seguros y criterios del color plegados.
44. **Ayudante «Masi» en todas las pantallas**: burbuja flotante abajo a la derecha con el icono de la marca (gota y moneda dentro de un globo de chat). Responde dudas con 25 respuestas escritas a partir de la plataforma, sugiere primero las de la pantalla actual, enlaza a la sección y puede abrir la guía «?». Sin IA ni red: la búsqueda es local por palabras clave, para cumplir la regla de no enviar datos a servicios externos. Si no encuentra la respuesta, lo dice y ofrece preguntas, en vez de inventar.

## Pendiente o fuera de alcance
- No hay despliegue verificado (ni Render ni Vercel): falta configurar las cuentas, las variables y hacer la prueba de humo con URL real.
- Sin pruebas E2E en navegador real; las pruebas de UI cubren cliente API, privacidad, CSV y rendimiento.
- Traducción al quechua pendiente de validación con hablantes. El aviso de voz del chat se quitó porque no hay audio grabado.
- Verificación de fuentes oficiales (DU 015-2026, CENEPRED, SBS) antes del pitch.
