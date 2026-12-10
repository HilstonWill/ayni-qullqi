import { createApp } from "./app";

const port = Number(process.env.PORT ?? 4000);
createApp().listen(port, () => {
  console.log(`Ayni Qullqi API (DEMO) escuchando en http://localhost:${port}`);
});
