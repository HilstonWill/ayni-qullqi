import { createApp } from "./app";
import { loadConfig } from "./config/env";

const config = loadConfig();
createApp().listen(config.port, "0.0.0.0", () => {
  console.log(`Qullqi Masi API (DEMO) en http://0.0.0.0:${config.port}/api/v1 · entorno ${config.nodeEnv}`);
  if (!config.allowedOrigins.length) console.warn("ALLOWED_ORIGINS vacío: ningún navegador podrá llamar a la API.");
});
