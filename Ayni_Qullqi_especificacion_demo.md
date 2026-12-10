# Ayni Qullqi: especificación de la demo para el agente de IA

> **Para el agente que implementa:** este documento es tu fuente de verdad. Construye una demo web **realista, rápida y honesta** (todos los datos son de demostración y así deben rotularse). Sigue el orden de la sección 12 y cumple los criterios de aceptación de la sección 13. Si algo no está definido, elige la opción más simple y déjalo anotado en `DECISIONES.md`.

---

## 0. Contexto del concurso (resumen de las bases)

- **Evento:** Hackathon "Soluciones MYPE frente al Fenómeno El Niño – Cusco 2026" (COREMYPE Cusco). Fase virtual el 10/12, de 4:00 a 8:00 p. m.; jornada presencial el 11/12, de 8:30 a. m. a 5:30 p. m., en el auditorio de la Caja Municipal Cusco.
- **Eje:** 3, Financiamiento (liquidez, acceso a recursos, gestión financiera, riesgos).
- **Fases y entregables:**
  1. *Descubre* (virtual): ficha de la problemática priorizada, a partir de 2 MYPE asignadas a la mesa.
  2. *Diseña*: ficha de la propuesta de solución.
  3. *Prototipa y valida*: **prototipo o modelo + registro de validación con las MYPE**.
  4. *Pitch final*: 5 minutos ante el jurado, con una presentación ejecutiva.
- **Criterios del jurado:** problemática 20 %, innovación 20 %, **impacto y resiliencia 25 %**, **viabilidad técnica y económica 20 %**, calidad y pitch 15 %.
- **Reglas que afectan al código:**
  - La solución se desarrolla en el evento. **Las herramientas o el código previos están permitidos solo si se declaran.** → Este repositorio es la *base previa declarada* (estructura, interfaz, motor genérico, datos de ejemplo). La adaptación a las 2 MYPE reales de la mesa se hace **el 11/12** (sección 12, fase B).
  - La información de las MYPE es reservada → no subir sus datos reales a servicios externos ni dejarlos en la demo pública después del evento.
  - Las soluciones podrán ser implementadas libremente por instituciones públicas y privadas → código limpio y documentado.
  - Presentes: Ministerio de la Producción, Gerencia Regional de Producción, Caja Cusco, cooperativas → la demo debe mostrar valor para **la MYPE, la Caja y el Estado**.

---

## 1. Qué es Ayni Qullqi (la propuesta)

**Problema:** En Cusco, El Niño 2026-2027 llega como sequía (95 de 116 distritos en riesgo alto o muy alto). La MYPE pierde producción y ventas, pero su cuota sigue igual. Se entera tarde, el crédito se restringe cuando más lo necesita y termina vendiendo barato sus animales, insumos o stock.

**Solución en 3 pasos:**

| Paso | Qué hace | Usuario |
|---|---|---|
| **1. Alerta** | Semáforo de sequía por distrito con base en avisos oficiales (SENAMHI, ENFEN y declaratorias de emergencia). La MYPE recibe el aviso por WhatsApp, en quechua o español. | MYPE, Estado |
| **2. Prueba** | Prueba de estrés El Niño: con 5 datos del negocio calcula cuántos meses aguanta la caja y si la MYPE puede pagar un crédito en 3 escenarios (normal, sequía moderada y sequía fuerte). Muestra fuentes y supuestos, y genera un informe en lenguaje sencillo. | MYPE, asesor de la Caja |
| **3. Respaldo** | Crédito de emergencia **preaprobado a la medida** (monto, plazo y gracia), apoyado en las garantías del DU 015-2026, **o** contacto con compradores aliados para vender a tiempo y a buen precio. | MYPE, Caja |

**Frase del pitch:** *"Cuando el Estado declara la alerta, la MYPE ya sabe cuánto puede pedir, cuánto puede pagar y a quién vender. El respaldo llega antes que la sequía."*

---

## 2. Objetivo de la demo

En 5 minutos, el jurado debe **ver funcionando** el recorrido completo de una MYPE real de la mesa:

1. El mapa de Cusco se pone en rojo → 2. llega el WhatsApp a la MYPE → 3. se ingresan sus 5 datos en vivo → 4. el semáforo de 3 escenarios muestra un crédito pagable → 5. la Caja ve la preaprobación en su tablero → 6. el Estado ve, por distrito, cuántas MYPE quedaron protegidas.

**Que se vea realista significa:** que se pueda abrir en una URL pública desde el celular del jurado, que el chat parezca WhatsApp, el mapa sea real (límites distritales de Cusco), los números cambien en vivo al tocar un dato y el informe se pueda descargar en PDF.

---

## 3. Stack tecnológico (obligatorio)

| Capa | Tecnología | Por qué |
|---|---|---|
| Framework | **Next.js 14+ (App Router) + TypeScript** | Una sola app para las 3 vistas; despliegue en un clic |
| Interfaz | **Tailwind CSS + shadcn/ui** (Radix) + **lucide-react** (iconos) | Aspecto profesional y rápido de construir |
| Gráficos | **Recharts** | Barras de escenarios y evolución de la caja |
| Mapa | **react-leaflet + Leaflet** con GeoJSON de los distritos de Cusco | Mapa real, sin clave de API |
| Estado | **Zustand** (con `persist` en localStorage, envuelto en try/catch) | Simple; sin backend obligatorio |
| Validación | **Zod** | Valida los 5 datos de entrada |
| Motor financiero | Módulo TypeScript puro `lib/engine/` + **Vitest** | Testeable; el contador valida las fórmulas |
| PDF | **@react-pdf/renderer** (o `window.print()` con CSS de impresión como respaldo) | Informe descargable |
| Datos | Archivos JSON en `/data` (seed) | Funciona sin internet |
| Despliegue | **Vercel** (URL pública) + `npm run build && npm start` local como respaldo sin internet | Realismo y plan B |
| Opcional | **Twilio WhatsApp Sandbox** o enlaces `wa.me` | Solo si sobra tiempo; la demo base usa un chat simulado |

**Prohibido en la demo:** pagos reales, datos personales reales en el seed, claves de API en el repositorio, dependencias que exijan cuentas de pago.

---

## 4. Arquitectura

```
┌──────────────────────── Next.js (App Router) ────────────────────────┐
│                                                                      │
│  /mype      Vista MYPE (móvil): chat tipo WhatsApp + prueba + informe│
│  /caja      Vista asesor de la Caja: cartera, semáforo, preaprobación│
│  /estado    Vista Estado/GORE: mapa de distritos + indicadores       │
│  /validacion Registro de validación con las MYPE (entregable fase 3) │
│  /demo      Modo presentación: guion de 6 pasos con botón "Siguiente"│
│  /supuestos Supuestos editables y fuentes                            │
│                                                                      │
│  lib/engine/   motor financiero puro (TS) ── tests con Vitest        │
│  lib/alerts/   reglas de alerta por distrito                         │
│  lib/chat/     máquina de estados del chat (guion bilingüe)          │
│  store/        Zustand: escenario activo, MYPE, cartera, validaciones│
│  data/         JSON: distritos, alertas, cartera ficticia, compradores│
└──────────────────────────────────────────────────────────────────────┘
        ▲ (opcional) /api/alerts   → lee data/alerts.json (simula SENAMHI/ENFEN)
        ▲ (opcional) /api/whatsapp → Twilio Sandbox
```

**Principio:** toda la lógica está en `lib/` y funciona sin servidor. Las rutas `/api` son una fachada para que la arquitectura se vea "de producción", y en el pitch se explica que se conectarían a SENAMHI, ENFEN y el core de la Caja.

**Arquitectura objetivo para el pitch** (diagrama en `/demo` y en el README, no se implementa):
`Fuentes oficiales (SENAMHI, ENFEN, CENEPRED) → Motor de alertas → Motor de prueba de estrés → API de la Caja (preaprobación) + WhatsApp Business API → Tablero del Estado`.

---

## 5. Estructura del repositorio

```
ayni-qullqi/
├─ app/
│  ├─ layout.tsx               # barra superior: logo, selector de vista, "DATOS DE DEMOSTRACIÓN"
│  ├─ page.tsx                 # portada: 3 tarjetas (MYPE, Caja, Estado) + botón "Iniciar demo"
│  ├─ mype/page.tsx
│  ├─ caja/page.tsx
│  ├─ estado/page.tsx
│  ├─ validacion/page.tsx
│  ├─ demo/page.tsx
│  ├─ supuestos/page.tsx
│  └─ api/alerts/route.ts
├─ components/
│  ├─ chat/PhoneFrame.tsx, ChatBubble.tsx, QuickReplies.tsx, AudioBubble.tsx
│  ├─ stress/InputsForm.tsx, ScenarioCards.tsx, CashRunwayChart.tsx, Recommendation.tsx
│  ├─ map/DistrictMap.tsx (dynamic import, ssr:false), Legend.tsx
│  ├─ caja/PortfolioTable.tsx, PreapprovalDrawer.tsx
│  ├─ report/ReportPdf.tsx
│  └─ ui/ (shadcn)
├─ lib/
│  ├─ engine/stress.ts, loan.ts, recommend.ts, types.ts
│  ├─ engine/__tests__/stress.test.ts
│  ├─ alerts/rules.ts
│  └─ chat/script.ts           # guion es/qu
├─ store/useAyni.ts
├─ data/
│  ├─ cusco-distritos.geojson  # límites distritales
│  ├─ alerts.json              # nivel por distrito (DEMO)
│  ├─ portfolio.json           # 36 clientes ficticios
│  ├─ buyers.json              # compradores aliados ficticios
│  └─ assumptions.json         # caídas por sector y escenario, TEA, topes
├─ public/audio/alerta-qu.mp3, alerta-es.mp3   # grabados por el líder del equipo
├─ README.md                   # cómo correr + declaración de herramientas previas
└─ DECISIONES.md
```

---

## 6. Modelo de datos (`lib/engine/types.ts`)

```ts
export type Sector = "alpaca_fibra" | "agricola" | "agroindustria" | "textil" | "servicios";
export type Nivel = "verde" | "ambar" | "rojo";
export type EscenarioId = "normal" | "moderada" | "fuerte";

export interface EntradaMype {           // los "5 datos" (+ 3 de crédito)
  sector: Sector;
  ventasMensuales: number;               // S/ promedio en meses normales
  costosVariablesPct: number;            // 0–1, sobre las ventas
  costosFijosMensuales: number;          // S/
  cuotaActual: number;                   // S/ por mes (0 si no tiene deuda)
  cajaDisponible: number;                // S/ ahorros más efectivo
  ultimoCreditoMonto?: number;           // para el tope
  tea?: number;                          // tasa efectiva anual, por defecto la de assumptions.json
}

export interface ResultadoEscenario {
  id: EscenarioId;
  ventas: number;
  margenOperativo: number;               // ventas*(1-cv) - fijos
  flujoLibre: number;                    // margen - cuotaActual
  mesesQueAguantaCaja: number | "∞";
  cuotaMaximaPagable: number;
  nivel: Nivel;
}

export interface Recomendacion {
  tipo: "credito" | "venta_anticipada" | "reprogramacion";
  monto: number; plazoMeses: number; graciaMeses: number; cuota: number;
  nivelGlobal: Nivel;
  textoSimple: string;                   // lenguaje sencillo, sin jerga
  supuestos: string[]; fuentes: string[];
}
```

---

## 7. Motor financiero (lo valida el contador)

Todas las constantes van en `data/assumptions.json` y se pueden editar en `/supuestos`.

**7.1 Caída de ventas por escenario (supuestos de demostración, editables):**

| Sector | Normal | Moderada | Fuerte |
|---|---|---|---|
| alpaca_fibra | 0 % | −20 % | −40 % |
| agricola | 0 % | −25 % | −50 % |
| agroindustria | 0 % | −15 % | −30 % |
| textil | 0 % | −15 % | −30 % |
| servicios | 0 % | −10 % | −20 % |

Además, los costos variables suben un 10 % (moderada) o un 20 % (fuerte), por ejemplo por forraje y agua. Cada valor debe mostrar el rótulo "supuesto, ajustar con datos de la MYPE".

**7.2 Fórmulas:**

```
ventas_e   = ventasMensuales × (1 − caida_e)
cv_e       = costosVariablesPct × (1 + alzaCostos_e)
margen_e   = ventas_e × (1 − cv_e) − costosFijosMensuales
flujo_e    = margen_e − cuotaActual
meses_e    = flujo_e ≥ 0 ? "∞" : cajaDisponible / |flujo_e|
cuotaMax_e = max(0, flujo_e × factorSeguridad)          // factorSeguridad = 0.5
i          = (1 + TEA)^(1/12) − 1                        // TEA por defecto 0.30 (DEMO)
cuota(P,n) = P × i / (1 − (1 + i)^(−n))                  // sistema francés
```

**7.3 Recomendación (`recommend.ts`):**

1. La cuota objetivo es `cuotaMax_fuerte`. Si es ≤ 0, se usa `cuotaMax_moderada`.
2. Plazo por defecto: 12 meses. Gracia: 2 meses si el distrito está en rojo, 1 si está en ámbar y 0 si está en verde. Durante la gracia los intereses se capitalizan: `P_efectivo = P × (1+i)^gracia`.
3. Monto = valor presente de la cuota objetivo en `(plazo − gracia)` meses, ajustado por la capitalización, **con tope** = `min(50 % de ultimoCreditoMonto, S/ 10,000)`. Se redondea hacia abajo a múltiplos de S/ 100.
4. **Semáforo global:**
   - 🟢 **verde**: con el crédito nuevo, el flujo del escenario fuerte sigue ≥ 0 → *"Crédito pagable incluso con sequía fuerte."*
   - 🟡 **ámbar**: es pagable solo en el escenario moderado → crédito menor o plazo mayor, y además se sugiere venta anticipada parcial.
   - 🔴 **rojo**: no es pagable ni en el moderado → **no recomendar crédito**. Recomendar venta anticipada y reprogramación (DU 015-2026). *Esto demuestra responsabilidad y evita el sobreendeudamiento.*
5. `textoSimple` de ejemplo: *"Puede pedir hasta S/ 2,000 a 12 meses con 2 meses de gracia. Su cuota sería S/ 210. Aun si la sequía es fuerte, su negocio podría pagarla."*

**7.4 Tests obligatorios (Vitest):**
- La cuota francesa coincide con un caso calculado a mano (P = 2,000, TEA 30 %, n = 10).
- El escenario fuerte nunca da más ventas que el moderado.
- Una MYPE con flujo fuerte negativo → `tipo !== "credito"`.
- El monto nunca supera el tope.
- Entradas inválidas (negativas, cv > 1) → error de Zod.

---

## 8. Las vistas en detalle

### 8.1 `/mype`: vista móvil con WhatsApp simulado
- `PhoneFrame` con la estética de WhatsApp: cabecera verde con "Ayni Qullqi · Caja Cusco ✓", burbujas, hora y doble check azul, respuestas rápidas.
- **Selector de idioma: Español | Runasimi.** Los textos en quechua viven en `lib/chat/script.ts` con la marca `// QU: revisar con el líder del equipo`. **No inventar quechua:** usar el texto en español entre corchetes como marcador si no hay traducción.
- Guion (máquina de estados):
  1. Alerta: *"⚠️ Aviso SENAMHI/ENFEN: su distrito {distrito} está en riesgo {nivel} de sequía para {meses}."* + burbuja de audio (`/public/audio`).
  2. *"¿Quiere saber si su negocio aguanta la sequía? Responda con 5 datos."* → abre `InputsForm` (dentro del chat o como hoja inferior).
  3. Resultado: 3 tarjetas de escenario (verde, ámbar o rojo) + la frase de la recomendación.
  4. Opciones: **[Activar mi preaprobación]** · **[Ver compradores]** · **[Descargar mi informe]**.
  5. Confirmación: *"Listo. Su crédito de S/ X queda preaprobado. Si la sequía se confirma en su distrito, se libera sin trámites nuevos."*
- Los cambios en los datos recalculan todo en vivo (sin botón de "calcular").

### 8.2 `/caja`: tablero del asesor
- Indicadores: clientes en distritos rojos, preaprobados, monto total preaprobado y **mora evitada estimada** (supuesto).
- `PortfolioTable` con los 36 clientes ficticios: nombre ficticio, distrito, sector, semáforo y monto sugerido. Filtros por distrito y semáforo.
- `PreapprovalDrawer`: detalle de la prueba de estrés del cliente, botón "Preaprobar" (cambia el estado y aparece una notificación) y la nota *"Cubierto por garantía DU 015-2026 (hasta 95 % en agro)"*.
- La MYPE cargada en `/mype` aparece arriba con la etiqueta **"NUEVA"**.

### 8.3 `/estado`: tablero del Estado (Produce / GORE)
- `DistrictMap`: distritos de Cusco coloreados por nivel de alerta; al pasar el cursor se ven el nombre, el nivel, las MYPE en riesgo y las MYPE protegidas.
- Indicadores: MYPE en riesgo, MYPE con respaldo, % de cobertura, garantía estatal movilizada (S/).
- Interruptor "Simular avance de la sequía", que cambia `alerts.json` de noviembre a enero con una animación de 3 pasos.

### 8.4 `/validacion`: registro de validación (entregable de la fase 3)
- Formulario por MYPE de la mesa: sector, problema confirmado (sí/no), ¿entendió el resultado? (1–5), ¿usaría la alerta por WhatsApp? (sí/no), ¿pediría el crédito sugerido? (sí/no/con cambios), comentarios textuales y cambios aplicados al prototipo.
- Botón para exportar a CSV y PDF. Esto es evidencia para el criterio de viabilidad.

### 8.5 `/demo`: modo presentación
- Pantalla completa, 6 pasos con "Siguiente" (o la tecla →), y cada paso abre la vista correcta con los datos ya cargados:
  1. Mapa en verde → animación a rojo.
  2. Llega el WhatsApp a la MYPE.
  3. Ingreso de los datos de la MYPE real de la mesa.
  4. Semáforo de 3 escenarios + recomendación.
  5. La Caja preaprueba.
  6. El Estado ve la cobertura + diagrama de arquitectura + frase final.
- Botón "Reiniciar demo" para dejar el estado limpio.

### 8.6 `/supuestos`
- Tabla editable con caídas por sector, alza de costos, TEA, factor de seguridad y topes.
- Lista de fuentes con fecha: CENEPRED/GORE (escenario de riesgo 2026-2027), ENFEN (comunicado oficial), DU 015-2026 (MEF), BCRP (mora con El Niño 1997-98) y BRAC (evidencia del crédito preaprobado).

---

## 9. Datos de demostración (`/data`)

- **GeoJSON de Cusco:** descargar los límites distritales oficiales (INEI o GEO GPS Perú, o un repositorio público de GeoJSON del Perú), filtrar el departamento de Cusco (13 provincias, ~116 distritos) y simplificar con mapshaper hasta < 1 MB. Si no hay internet: usar polígonos simplificados de 10 a 15 distritos y anotarlo en `DECISIONES.md`.
- **alerts.json:** `{ ubigeo, distrito, provincia, nivel_nov, nivel_dic, nivel_ene, fuente: "DEMO basada en escenario CENEPRED" }`. Que haya mayoría de rojos en las provincias altas (Canchis, Espinar, Chumbivilcas, Canas, Quispicanchi) para que coincida con el relato.
- **portfolio.json:** 36 clientes con **nombres ficticios evidentes**, distintos sectores y montos realistas (créditos de S/ 2,000 a S/ 15,000).
- **buyers.json:** 6 compradores ficticios (frigorífico regional, restaurante, acopiador de fibra, programa de compras públicas, etc.) con producto, precio de referencia y contacto ficticio.
- Rótulo fijo en el layout: **"DATOS DE DEMOSTRACIÓN · No son decisiones crediticias reales."**

---

## 10. Diseño visual

- Paleta: verde andino `#1F7A4D` (principal), terracota `#C2562D` (acento), arena `#F6F1E7` (fondo) y semáforo estándar (verde `#16A34A`, ámbar `#D97706`, rojo `#DC2626`).
- Tipografía: Inter (texto) y una sans de fantasía con peso en los títulos.
- Logo: tipográfico "Ayni Qullqi" con un ícono simple de una gota y una moneda (hecho en SVG; nada de marcas reales).
- Primero móvil para `/mype`; escritorio para `/caja` y `/estado`. Contraste AA y botones grandes, porque la MYPE usa poco la tecnología.
- Números en formato `S/ 2,000`; fechas en español.
- Microinteracciones: números que suben al recalcular, aparición de la burbuja con un "escribiendo…" de 800 ms y toast al preaprobar.

---

## 11. Privacidad y honestidad (obligatorio)

- Datos de la MYPE real de la mesa: solo en el navegador (localStorage), con un botón **"Borrar datos de esta MYPE"**. No se envían a ningún servidor ni a ninguna IA externa.
- Consentimiento visible antes de ingresar datos (Ley 29733): *"Sus datos solo se usan para esta simulación."*
- La demo **no aprueba créditos reales**; dice "preaprobación simulada".
- Cada cifra del motor lleva un ícono ⓘ con su supuesto y su fuente.

---

## 12. Plan de implementación

### Fase A: base previa declarada (antes del 10/12)
1. `create-next-app` + Tailwind + shadcn/ui + dependencias (sección 3).
2. Motor `lib/engine` + tests en verde.
3. Datos de `/data` y mapa funcionando.
4. Vistas `/mype`, `/caja`, `/estado` y `/supuestos` con datos de ejemplo.
5. `/demo` con el guion y despliegue en Vercel.
6. README con la sección **"Declaración de herramientas previas"**: qué se hizo antes del evento (estructura, interfaz, motor genérico, datos ficticios) y qué se hará en el evento.

### Fase B: en el evento (10–11/12), con las 2 MYPE asignadas
1. Ajustar `assumptions.json` al sector y a los números reales de cada MYPE (el contador).
2. Cargar sus 5 datos en vivo y revisar que la recomendación tenga sentido.
3. Ajustar los textos del chat a su problema concreto (y el quechua, con el líder del equipo).
4. Construir `/validacion` y llenarlo con las 2 MYPE.
5. Preparar el estado inicial del modo `/demo` con la MYPE elegida para el pitch.
6. Compilar, desplegar y probar en el celular. Tener lista la versión local por si falla internet.

---

## 13. Criterios de aceptación

- [ ] `npm run build` sin errores; `npm test` en verde.
- [ ] El recorrido completo de `/demo` funciona en menos de 4 minutos sin recargar la página.
- [ ] Cambiar las ventas en el formulario recalcula los 3 escenarios en < 100 ms.
- [ ] Una MYPE con flujo negativo en el escenario fuerte **no** recibe recomendación de crédito.
- [ ] El mapa muestra los distritos de Cusco con colores y un tooltip.
- [ ] El informe PDF se descarga con datos, supuestos, fuentes y la recomendación.
- [ ] Se ve bien en un celular de 360 px y en un proyector de 1280 × 720.
- [ ] Rótulo de "datos de demostración" visible en todas las vistas.
- [ ] El registro de validación se exporta a CSV.
- [ ] Funciona sin internet con `npm start` (salvo los mosaicos del mapa: usar fondo liso como respaldo).

---

## 14. Guion del pitch (5 minutos) vinculado a la demo

| Tiempo | Quién | Qué se muestra |
|---|---|---|
| 0:00–0:45 | Líder | Problema: mapa rojo y la cifra de 95 de 116 distritos. *"La cuota no espera a la lluvia."* |
| 0:45–1:30 | Ingeniero (demo) | Llega el WhatsApp en quechua a la MYPE de la mesa. |
| 1:30–2:30 | Contador | Los 5 datos en vivo → 3 escenarios → *"pagable incluso con sequía fuerte"*. |
| 2:30–3:15 | Administrador | La Caja preaprueba; garantía DU 015-2026; venta anticipada como alternativa. |
| 3:15–4:00 | Ingeniero (demo) | Tablero del Estado: cobertura por distrito; registro de validación con las 2 MYPE. |
| 4:00–5:00 | Líder | Viabilidad: piloto con 1 cadena, 2 distritos y ~100 MYPE; costo bajo; replicable en Puno, Apurímac y Arequipa. Frase final. |

---

## 15. Fuera de alcance (fase 2, solo se menciona en el pitch)
- Modelo predictivo propio con satélite o ML (YakuPredict completo).
- Integración real con WhatsApp Business API y con el core bancario.
- Observatorio de mercado completo y análisis de los 4 sectores.
- Marketplace de compradores.
