# Qullqi Masi

Herramienta para que la micro y pequeña empresa (MYPE) mida cuánto aguanta su caja frente a El Niño y otros riesgos, y elija un financiamiento que pueda pagar. Hackathon MYPE El Niño · Cusco 2026 · Eje 3: Financiamiento.

> **Prototipo de demostración.** La cartera (36 clientes), los niveles de alerta por distrito, los compradores y las decisiones de la entidad financiera son **ficticios**. No se otorgan créditos ni se contratan seguros reales. Las fuentes oficiales figuran como «pendiente de verificación» hasta comprobarlas.

## Qué incluye

La plataforma está pensada **para el empresario**: pocas secciones, lenguaje simple y resultados en palabras.

| Sección (menú del empresario) | Rutas | Qué hace |
| --- | --- | --- |
| Mi negocio | `/mype`, `/mype/dashboard`, `/mype/diagnostico` | Resumen: cómo está el negocio, cuánto aguanta si pasa algo, cuánto puede pedir y qué hacer ahora |
| Mis datos | `/mype/perfil`, `/mype/asistente` | Los 5 datos (con «no sé»), garante, socios, copia de los datos en un archivo propio (exportar/importar); asistente tipo chat |
| Mis cuentas | `/mype/ventas`, `/mype/gastos`, `/mype/balance` | Cuaderno de entradas y salidas, CSV, lo que tengo y lo que debo |
| ¿Y si pasa algo? | `/mype/riesgos` | 17 riesgos (sequía, combustible, proveedor, turismo, problema familiar, robo, extorsión…) explicados en palabras; ajustes avanzados plegados |
| Financiamiento | `/mype/financiamiento`, `/mype/calendario`, `/mype/seguros` | Cuánto puede pedir (S/ 300 a S/ 20 000), calendario de pagos según temporada alta y baja, qué hacer si no puede pagar la cuota, seguros |
| Mi carpeta | `/mype/pasaporte` | Lista de lo que pide el analista y PDF local |
| Consejos | `/mype/asesoramiento`, `/mype/formalizacion` | Cuentas, marketing digital, temporada, proveedores, sequía y riego, costos, crecer, uso del celular, apoyos (PROCOMPITE, COREMYPE), créditos; formalización paso a paso |

Vistas **para aliados** (`/aliados`): entidad financiera simulada (`/caja`), Estado (`/estado`), validación (`/validacion`), supuestos (`/supuestos`) y demostración (`/demo`).

## Arquitectura

```
packages/financial-engine   Motor compartido (TypeScript, Decimal.js, Zod) + fixtures ficticios. Navegador y Node.
backend                     API Express 5 en /api/v1 (Render). Sesiones demo en memoria.
frontend                    Next.js 16 + React 19 (Vercel). Calcula todo en el navegador con el mismo motor.
```

- Un solo `package-lock.json` (npm workspaces). Node 22 (`.nvmrc`).
- **Privacidad:** los datos de la MYPE nunca salen del navegador. La API solo recibe identificadores de clientes ficticios (`C001`…`C036`) y parámetros demo; rechaza datos personales y texto libre (422).
- **Modo local:** si la API no responde (por ejemplo, Render dormido), el frontend sigue funcionando con el motor local y lo indica en pantalla. Las acciones simuladas hechas sin conexión se reconcilian solo si son de fixtures.

## Requisitos e instalación

```bash
nvm use            # Node 22
npm ci             # instala los tres paquetes
npm run build:engine
```

Copie las variables de ejemplo:

```bash
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env.local
```

## Comandos

| Comando | Qué hace |
| --- | --- |
| `npm run dev:api` | API en http://localhost:4000/api/v1 (docs en `/api/v1/docs`) |
| `npm run dev:web` | Frontend en http://localhost:3000 |
| `npm test` | Compila el motor y ejecuta las pruebas de motor, API y frontend |
| `npm run typecheck` | Verificación de tipos de todos los paquetes |
| `npm run build` | Compila motor, API y frontend |

Para ejecutar en paralelo, abra dos terminales con `npm run dev:api` y `npm run dev:web` (compile el motor antes con `npm run build:engine`).

## API (`/api/v1`)

Respuesta: `{ success: true, data, meta: { demo, methodologyVersion } }` o `{ success: false, error: { code, message, details } }`.

| Método | Ruta |
| --- | --- |
| GET | `/health`, `/openapi.json`, `/docs` |
| GET | `/assumptions`, `/alerts?periodo=`, `/buyers`, `/financing/options`, `/insurance/options`, `/sources` |
| GET | `/portfolio` (filtros), `/portfolio/:id`, `/state/indicators` |
| POST | `/demo/session`, `/demo/reset` |
| POST | `/portfolio/:id/preapproval`, `/portfolio/:id/reschedule` (requieren `X-Session-Token`) |
| POST | `/financial/diagnostic`, `/financial/stress-test`, `/financial/recommendations`, `/financial/credit-simulation` (solo `clienteId` de fixtures) |

Seguridad: helmet, CORS con lista exacta de orígenes, límite de peticiones, cuerpo máximo 20 KB, logs sin cuerpo ni tokens.

## Despliegue

**Producción actual:** web en https://qullqi-masi.vercel.app (Vercel, proyecto `qullqi-masi`) y API en https://qullqi-masi.onrender.com/api/v1 (Render, servicio `qullqi-masi`), ambas desplegadas desde la rama `main` de [HilstonWill/qullqi-masi](https://github.com/HilstonWill/qullqi-masi). El dominio antiguo `ayni-qullqi.vercel.app` redirige al nuevo; la API antigua `ayni-qullqi-api` está retirada.

**No hay despliegue verificado todavía.** Pasos previstos:

1. **Render (API):** crear un Blueprint desde `render.yaml`. Definir `ALLOWED_ORIGINS` con la URL exacta de Vercel (sin `*`). Comprobar `https://<servicio>.onrender.com/api/v1/health`.
2. **Vercel (web):** importar el repositorio con *Root Directory* `frontend` (usa `frontend/vercel.json`, que instala desde la raíz y compila el motor). Definir `NEXT_PUBLIC_API_URL=https://<servicio>.onrender.com/api/v1`.
3. Prueba de humo: abrir `/caja` y ver «Estado remoto (API)»; preaprobar un cliente; detener la API y confirmar que la app pasa a «Estado local».

El plan gratuito de Render se suspende sin tráfico: la primera petición puede tardar. La app no depende de ello para funcionar.

## Guion de pitch (≈4 min, use `/demo`)

1. **Alerta** (30 s): mapa real de Cusco con niveles ficticios; cambiar de período.
2. **MYPE** (40 s): el chat pide 5 datos; mostrar que «no sé» deja el resultado incompleto.
3. **Prueba de estrés** (40 s): tres escenarios, brecha y meses de autonomía.
4. **Financiamiento** (40 s): monto sugerido con cuota y verificaciones; luego «severo extremo» → ruta de recuperación, sin crédito.
5. **Pasaporte** (20 s): PDF generado en el navegador.
6. **Entidad y Estado** (40 s): cartera ficticia, preaprobación bloqueada si el severo es deficitario, indicadores agregados.

## Declaración de uso de IA generativa

El equipo usó IA generativa como herramienta de apoyo durante el desarrollo:

| Herramienta | Para qué se usó |
|---|---|
| **Claude Code** (Anthropic, modelo Claude Opus) | Escribir y revisar el código (motor financiero, API, interfaz), las pruebas automáticas y la documentación (este README, `DECISIONES.md`, guía e informe); proponer textos simples para la interfaz; configurar el despliegue en Vercel y Render. |
| **ChatGPT** (OpenAI) | Ordenar las notas de las reuniones con los empresarios. *(El equipo debe confirmar o completar este uso.)* |

Qué **no** hizo la IA:

- **Los datos de los casos** (taller de telares, cacao y chocolate) vienen de las conversaciones del equipo con los empresarios. Los montos que ellos no dieron están marcados en la plataforma como «estimado».
- **Las decisiones del producto** las tomó el equipo: qué problema resolver, las reglas (no recomendar crédito si el escenario severo no alcanza) y qué datos pedir.
- **La plataforma no usa IA al funcionar.** El chat del empresario sigue un guion fijo y todos los cálculos son fórmulas del motor financiero, verificadas con pruebas. Ningún dato del usuario se envía a un servicio de IA. El ayudante flotante «Masi» (abajo a la derecha) tampoco es IA: busca la pregunta entre respuestas escritas a partir de la propia plataforma (`frontend/lib/asistente.ts`), en el navegador y sin enviar nada.

Todo lo generado con IA fue revisado y probado por el equipo, que es responsable del resultado. Las fotos de la portada son de terceros y su licencia está pendiente de confirmar.

## Datos y licencias

- Límites distritales: GeoJSON de Cusco bajo licencia MPL-2.0; procedencia en `frontend/public/geo/FUENTE.md`.
- Fixtures: `packages/financial-engine/src/fixtures/*.json` (todos marcados como demostración).
- Decisiones de diseño y metodología: [DECISIONES.md](DECISIONES.md).
