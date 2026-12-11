"use client";
import { useEffect, useId, useState } from "react";
import { Input, Label } from "@/components/ui/form";
import { InfoTip } from "@/components/ui/info-tip";
import { cn } from "@/lib/utils";

/**
 * Campo numérico con opción «No sé» (null). Nunca convierte un vacío o un «no sé» a cero.
 * `porcentaje`: muestra 0–100 y guarda una fracción 0–1.
 */
export function CampoNumero({
  label,
  ayuda,
  valor,
  onChange,
  prefijo,
  sufijo,
  porcentaje = false,
  permitirNoSe = true,
  max,
  paso = 1,
  deslizador = false,
  dataGuia,
  porque,
  ejemplo,
  opcionesNoSe,
  calculadora,
}: {
  label: string;
  ayuda?: string;
  valor: number | null | undefined;
  onChange: (v: number | null) => void;
  prefijo?: string;
  sufijo?: string;
  porcentaje?: boolean;
  permitirNoSe?: boolean;
  max?: number;
  paso?: number;
  deslizador?: boolean;
  dataGuia?: string;
  /** Por qué se pregunta, en una línea. */
  porque?: string;
  /** Ejemplo de un caso real (empresarios que presentaron su caso). */
  ejemplo?: string;
  /** Si no sabe: respuestas aproximadas para elegir. */
  opcionesNoSe?: { texto: string; valor: number }[];
  /** Si no sabe: una cuenta sencilla para calcularlo. */
  calculadora?: "cantidad_precio" | "suma_gastos";
}) {
  const id = useId();
  const aTexto = (v: number | null | undefined) =>
    v === null || v === undefined ? "" : porcentaje ? String(Math.round(v * 1000) / 10) : String(v);
  const [texto, setTexto] = useState(aTexto(valor));
  const [error, setError] = useState<string | null>(null);
  const noSe = valor === null || valor === undefined;
  const [ayudando, setAyudando] = useState(false);

  useEffect(() => {
    const actual = texto.trim() === "" ? null : Number(texto.replace(",", ".")) / (porcentaje ? 100 : 1);
    const v = valor ?? null;
    if (actual === null ? v !== null : v === null || Math.abs(actual - v) > 1e-9) setTexto(aTexto(valor));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [valor]);

  const cambiar = (t: string) => {
    setTexto(t);
    const raw = t.replace(",", ".").trim();
    if (raw === "") {
      setError(null);
      onChange(null);
      return;
    }
    const n = Number(raw);
    if (!Number.isFinite(n)) return setError("Escriba un número");
    if (n < 0) return setError("No puede ser negativo");
    if (porcentaje && n > 100) return setError("Máximo 100 %");
    if (max !== undefined && !porcentaje && n > max * 100) return setError("Valor demasiado alto");
    setError(null);
    onChange(porcentaje ? n / 100 : n);
  };

  const numero = valor ?? 0;
  const maxRango = porcentaje ? 100 : Math.max(max ?? 10000, Math.ceil((numero * 1.25) / paso) * paso);
  const visible = porcentaje ? numero * 100 : numero;

  return (
    <div className="grid gap-1" data-guia={dataGuia}>
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <Label htmlFor={id} className="flex items-center gap-1 text-[15px]">
            {label}
            {ayuda && <InfoTip supuesto={ayuda} />}
          </Label>
          {porque && <p className="text-[13px] text-tinta-suave">{porque}</p>}
        </div>
        {permitirNoSe && (
          <button
            type="button"
            aria-pressed={ayudando}
            onClick={() => {
              if (ayudando) return setAyudando(false);
              setAyudando(true);
              setTexto("");
              setError(null);
              onChange(null);
            }}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1 text-[13px] font-semibold transition",
              ayudando ? "border-andino bg-andino text-white" : "border-linea bg-white text-tinta-suave hover:border-andino/50",
            )}
          >
            No sé
          </button>
        )}
      </div>
      <div className="relative">
        {prefijo && <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-tinta-tenue">{prefijo}</span>}
        <Input
          id={id}
          inputMode="decimal"
          autoComplete="off"
          value={texto}
          placeholder={noSe ? "No sé" : "0"}
          onChange={(e) => cambiar(e.target.value)}
          onFocus={(e) => e.target.select()}
          className={cn("tabular", prefijo && "pl-9", sufijo && "pr-8", error && "border-semaforo-rojo ring-1 ring-semaforo-rojo")}
          aria-invalid={!!error}
        />
        {sufijo && <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-sm text-tinta-tenue">{sufijo}</span>}
      </div>
      {deslizador && !noSe && (
        <input
          type="range"
          className="rango"
          aria-label={`Ajustar: ${label}`}
          min={0}
          max={maxRango}
          step={porcentaje ? 1 : paso}
          value={Math.min(visible, maxRango)}
          style={{ ["--p" as string]: `${Math.min(100, (visible / maxRango) * 100)}%` }}
          onChange={(e) => cambiar(e.target.value)}
        />
      )}
      {ejemplo && !ayudando && <p className="text-xs text-tinta-tenue">Ejemplo: {ejemplo}</p>}
      {ayudando && (
        <AyudaNoSe
          opciones={opcionesNoSe}
          calculadora={calculadora}
          usar={(v) => {
            setAyudando(false);
            cambiar(String(porcentaje ? Math.round(v * 100) : v));
          }}
        />
      )}
      {error && <p className="text-xs font-medium text-semaforo-rojo">{error}</p>}
    </div>
  );
}

/** Ayuda cuando el empresario no sabe un dato: elegir lo más parecido o hacer una cuenta sencilla. */
function AyudaNoSe({
  opciones,
  calculadora,
  usar,
}: {
  opciones?: { texto: string; valor: number }[];
  calculadora?: "cantidad_precio" | "suma_gastos";
  usar: (v: number) => void;
}) {
  const [a, setA] = useState("");
  const [b, setB] = useState("");
  const [c, setC] = useState("");
  const [d, setD] = useState("");
  const n = (x: string) => {
    const v = Number(x.replace(",", "."));
    return Number.isFinite(v) && v > 0 ? v : 0;
  };
  const total = calculadora === "cantidad_precio" ? n(a) * n(b) : n(a) + n(b) + n(c) + n(d);
  const campo = (etq: string, v: string, set: (x: string) => void, pre = "S/") => (
    <label className="grid gap-0.5 text-[13px] font-medium">
      {etq}
      <span className="relative">
        {pre && <span className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-xs text-tinta-tenue">{pre}</span>}
        <Input inputMode="decimal" value={v} onChange={(e) => set(e.target.value)} className={cn("h-10 tabular", pre && "pl-8")} placeholder="0" />
      </span>
    </label>
  );
  return (
    <div className="grid gap-2 rounded-xl bg-andino-wash p-3">
      <p className="text-[14px] font-semibold text-andino-dark">No pasa nada. {calculadora ? "Hagamos la cuenta juntos:" : "Elija lo más parecido:"}</p>
      {opciones && (
        <div className="flex flex-wrap gap-2">
          {opciones.map((o) => (
            <button key={o.texto} type="button" onClick={() => usar(o.valor)} className="min-h-10 rounded-full border border-andino/30 bg-white px-3 text-[14px] font-semibold hover:border-andino">
              {o.texto}
            </button>
          ))}
        </div>
      )}
      {calculadora === "cantidad_precio" && (
        <div className="grid grid-cols-2 gap-2">
          {campo("¿Cuántos vende al mes?", a, setA, "")}
          {campo("¿A cuánto cada uno?", b, setB)}
        </div>
      )}
      {calculadora === "suma_gastos" && (
        <div className="grid grid-cols-2 gap-2">
          {campo("Alquiler", a, setA)}
          {campo("Luz, agua, internet", b, setB)}
          {campo("Sueldos", c, setC)}
          {campo("Gastos de su casa", d, setD)}
        </div>
      )}
      {calculadora && (
        <button
          type="button"
          disabled={total <= 0}
          onClick={() => usar(Math.round(total))}
          className="min-h-10 rounded-full bg-andino px-4 text-[14px] font-semibold text-white disabled:opacity-40"
        >
          Usar S/ {Math.round(total).toLocaleString("es-PE")}
        </button>
      )}
      <p className="text-xs text-tinta-suave">Si lo deja en blanco, no podremos darle su resultado. Un número aproximado está bien.</p>
    </div>
  );
}
