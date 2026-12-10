// Copia el motor financiero y los datos de demostración del backend (fuente de verdad)
// al frontend, para que el frontend calcule en el navegador (privacidad y modo sin internet).
// Uso: node scripts/sync-shared.mjs   (o `npm run sync` desde la raíz)
import { copyFileSync, mkdirSync, readdirSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const raiz = join(dirname(fileURLToPath(import.meta.url)), "..");
const pares = [
  [join(raiz, "backend/src/engine"), join(raiz, "frontend/lib/engine"), (f) => f.endsWith(".ts")],
  [join(raiz, "backend/src/data"), join(raiz, "frontend/data"), (f) => f.endsWith(".json")],
];

for (const [origen, destino, filtro] of pares) {
  mkdirSync(destino, { recursive: true });
  for (const f of readdirSync(origen).filter(filtro)) {
    copyFileSync(join(origen, f), join(destino, f));
    console.log(`  ${f} → ${destino.replace(raiz, "")}`);
  }
}
console.log("Sincronización lista.");
