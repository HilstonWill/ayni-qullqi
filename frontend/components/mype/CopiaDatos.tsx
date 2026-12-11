"use client";
import { Download, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { armarCopia, leerCopia } from "@/lib/copia";
import { mypeActivo } from "@/store/mype";

/** Exportar e importar los datos del empresario como archivo propio. Todo ocurre en el navegador. */
export function CopiaDatos() {
  const input = useRef<HTMLInputElement>(null);
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);

  const descargar = () => {
    const url = URL.createObjectURL(new Blob([armarCopia(mypeActivo())], { type: "application/json" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = `mis-datos-negocio-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMensaje({ ok: true, texto: "Copia guardada en su equipo." });
  };

  const cargar = async (f: File | undefined) => {
    if (!f) return;
    if (f.size > 2_000_000) return setMensaje({ ok: false, texto: "El archivo es demasiado grande." });
    const r = leerCopia(await f.text());
    if (!r.ok) return setMensaje({ ok: false, texto: r.error });
    mypeActivo().cargarDatos(r.datos);
    setMensaje({ ok: true, texto: "Datos cargados." });
    if (input.current) input.current.value = "";
  };

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <CardTitle>Sus datos son suyos</CardTitle>
        <CardDescription>
          Guarde una copia en un archivo para pasarla a otro equipo, mostrarla a un asesor o volver a cargarla después. El archivo se crea y se lee en su equipo; no se sube a internet.
        </CardDescription>
      </CardHeader>
      <CardContent className="flex flex-wrap items-center gap-3">
        <Button variant="outline" onClick={descargar}>
          <Download /> Guardar copia
        </Button>
        <Button variant="outline" onClick={() => input.current?.click()}>
          <Upload /> Cargar copia
        </Button>
        <input ref={input} type="file" accept="application/json,.json" className="hidden" onChange={(ev) => void cargar(ev.target.files?.[0])} />
        {mensaje && <span className={mensaje.ok ? "text-sm text-semaforo-verde" : "text-sm text-semaforo-rojo"}>{mensaje.texto}</span>}
      </CardContent>
    </Card>
  );
}
