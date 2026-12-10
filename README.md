# Ayni Qullqi · El respaldo llega antes que la sequía

Demo para el **Hackathon "Soluciones MYPE frente al Fenómeno El Niño – Cusco 2026"** (COREMYPE Cusco), eje 3: Financiamiento.

> **DATOS DE DEMOSTRACIÓN.** Clientes, compradores y niveles de alerta son ficticios. La demo no aprueba créditos reales: las preaprobaciones son simuladas.

**Alerta → Prueba → Respaldo.** Cuando un distrito entra en alerta de sequía (SENAMHI, ENFEN, declaratorias de emergencia), la MYPE recibe un WhatsApp en quechua o español. Con 5 datos de su negocio se calcula cuántos meses aguanta su caja y si puede pagar un crédito en 3 escenarios (normal, sequía moderada y sequía fuerte). Luego recibe un **crédito de emergencia preaprobado a la medida** (con las garantías del DU 015-2026) o el contacto de **compradores aliados** para vender a tiempo.

## Estructura (frontend y backend separados)

```
ayni-qullqi/
├─ frontend/          Next.js 14 (App Router) + TypeScript + Tailwind → Vercel
│  ├─ app/            /, /mype, /caja, /estado, /validacion, /demo, /supuestos, /api/alerts
│  ├─ components/     chat, stress, map, caja, estado, report, ui (estilo shadcn)
│  ├─ lib/engine/     COPIA del motor (se sincroniza desde backend; no editar aquí)
│  ├─ lib/            alerts/rules.ts, chat/script.ts (guion es/qu), hooks, api
│  ├─ store/          Zustand (persistido en localStorage con try/catch)
│  ├─ data/           COPIA de los JSON de demo (respaldo sin internet)
│  └─ public/geo/     cusco-distritos.geojson (108 distritos, 49 KB)
├─ backend/           Express + TypeScript → Render
│  ├─ src/engine/     motor financiero puro (FUENTE DE VERDAD) + tests Vitest
│  ├─ src/data/       alerts.json, portfolio.json, buyers.json, assumptions.json, sources.json
│  └─ src/app.ts      API REST
├─ scripts/           sync-shared.mjs, generar_datos_demo.py
├─ render.yaml        Blueprint de Render (backend)
├─ DECISIONES.md
└─ Ayni_Qullqi_especificacion_demo.md
```

**Principio de privacidad:** el frontend calcula la prueba de estrés **en el navegador** con su copia del motor. Los datos de la MYPE real nunca se envían al backend. El backend sirve los datos de referencia (alertas, cartera ficticia, compradores, supuestos y fuentes) y expone el motor como servicio (`POST /api/stress`) para mostrar cómo se integraría con el core de la Caja. Si el backend no responde, el frontend sigue funcionando con `frontend/data` (indicador **API/Local** en la barra superior).

## Correr en local

Requisitos: Node 18.18+ (probado con Node 22).

```bash
npm run install:all          # instala backend y frontend
npm test                     # tests del motor y de la API (Vitest)

# Terminal 1: API en http://localhost:4000
npm run dev:api

# Terminal 2: web en http://localhost:3000
cp frontend/.env.example frontend/.env.local   # y poner NEXT_PUBLIC_API_URL=http://localhost:4000
npm run dev:web
```

**Plan B sin internet:** `npm run build` y luego `npm --prefix frontend start`. Funciona todo con los datos locales; solo faltan los mosaicos del mapa (marcar «Fondo liso»). Ojo: `next build` descarga las fuentes de Google, así que hay que compilar **antes**, con internet.

Si se cambia el motor o los datos en `backend/src`, ejecutar `npm run sync` para copiarlos al frontend.

## Despliegue

### Backend en Render
1. Subir el repositorio a GitHub.
2. Render → **New → Blueprint** → elegir el repositorio (usa `render.yaml`), o bien **New → Web Service** con:
   - Root Directory: `backend`
   - Build Command: `npm ci --include=dev && npm run build`
   - Start Command: `npm start`
   - Health Check Path: `/health`
3. Variable `ALLOWED_ORIGINS`: la URL de Vercel (p. ej. `https://ayni-qullqi.vercel.app,*.vercel.app`). Con `*` acepta cualquier origen.
4. Probar `https://<servicio>.onrender.com/health`.

> El plan gratuito de Render "duerme" tras 15 min sin uso; el primer pedido tarda ~30-60 s. **Abrir la URL `/health` 2 minutos antes del pitch.** Mientras tanto, el frontend funciona con los datos locales.

### Frontend en Vercel
1. Vercel → **Add New → Project** → importar el repositorio.
2. **Root Directory: `frontend`** (framework Next.js detectado).
3. Variable de entorno `NEXT_PUBLIC_API_URL` = `https://<servicio>.onrender.com` (sin barra final).
4. Deploy. Abrir la URL en el celular y probar `/demo`.

## API (backend)

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/health` | Estado del servicio |
| GET | `/api/alerts?mes=nov\|dic\|ene` | Nivel de alerta por distrito (simula SENAMHI/ENFEN) |
| GET | `/api/portfolio?mes=` | 36 clientes ficticios con su prueba de estrés (simula el core de la Caja) |
| GET | `/api/buyers?sector=&provincia=` | Compradores aliados ficticios |
| GET | `/api/assumptions` | Supuestos del motor |
| GET | `/api/sources` | Fuentes |
| POST | `/api/stress` | `{ entrada, nivelDistrito, supuestos? }` → 3 escenarios + recomendación (validado con Zod) |

## Motor financiero (sección 7)

`backend/src/engine/`: `stress.ts` (escenarios), `loan.ts` (sistema francés, gracia con capitalización), `recommend.ts` (semáforo y recomendación), `schema.ts` (Zod). Tests en `backend/src/engine/__tests__/stress.test.ts`: cuota francesa calculada a mano (P = 2,000; TEA 30 %; n = 10 → S/ 225.11), fuerte ≤ moderado, sin crédito si el flujo fuerte es negativo, tope y validación de entradas.

## Guion de la demo (`/demo`, teclas ← →)

1. Mapa de Cusco de noviembre a enero, en rojo · 2. Llega el WhatsApp · 3. 5 datos en vivo · 4. Semáforo de 3 escenarios + recomendación · 5. La Caja preaprueba · 6. El Estado ve la cobertura + arquitectura + frase final. Botón **Reiniciar demo**.

## Declaración de herramientas previas

Según las bases, el código previo está permitido si se declara. **Antes del evento (fase A)** se preparó esta base:

- Estructura del repositorio, interfaz (vistas MYPE, Caja, Estado, Supuestos, Validación y Demo) y componentes visuales.
- Motor financiero genérico con tests, y API de demostración.
- Datos **ficticios**: cartera de 36 clientes, 6 compradores, niveles de alerta simulados y supuestos genéricos por sector.
- Límites distritales de Cusco del repositorio público [juaneladio/peru-geojson](https://github.com/juaneladio/peru-geojson) (basado en INEI).
- Herramientas: Next.js, React, Tailwind, Recharts, Leaflet/react-leaflet, Zustand, Zod, @react-pdf/renderer, Express, Vitest. Se usó un asistente de IA para programar.

**En el evento (fase B, 10 y 11/12)**, con las 2 MYPE asignadas a la mesa:

1. Ajustar `assumptions.json` a su sector y a sus números (el contador).
2. Cargar sus 5 datos en vivo y revisar que la recomendación tenga sentido (`MYPE_DEMO` en `frontend/store/useAyni.ts`).
3. Ajustar los textos del chat a su problema y validar el quechua con el líder del equipo (`frontend/lib/chat/script.ts`).
4. Llenar `/validacion` con las 2 MYPE y exportar a CSV y PDF.
5. Grabar los audios `frontend/public/audio/alerta-qu.mp3` y `alerta-es.mp3`.
6. Compilar, desplegar y probar en el celular; tener lista la versión local.

**Información reservada:** los datos reales de las MYPE no se suben al repositorio ni a servicios externos, y se borran de la demo pública después del evento (botón «Borrar datos de esta MYPE»).

## Licencia y reutilización

Las soluciones pueden ser implementadas libremente por instituciones públicas y privadas. Código abierto para su reutilización.
