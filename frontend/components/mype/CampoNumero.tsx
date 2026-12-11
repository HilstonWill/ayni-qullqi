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
}) {
  const id = useId();
  const aTexto = (v: number | null | undefined) =>
    v === null || v === undefined ? "" : porcentaje ? String(Math.round(v * 1000) / 10) : String(v);
  const [texto, setTexto] = useState(aTexto(valor));
  const [error, setError] = useState<string | null>(null);
  const noSe = valor === null || valor === undefined;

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
      <div className="flex items-center justify-between gap-2">
        <Label htmlFor={id} className="flex items-center gap-1">
          {label}
          {ayuda && <InfoTip supuesto={ayuda} />}
        </Label>
        {permitirNoSe && (
          <label className="inline-flex cursor-pointer items-center gap-1 text-xs font-medium text-tinta-tenue">
            <input
              type="checkbox"
              className="h-3.5 w-3.5 accent-andino"
              checked={noSe}
              onChange={(e) => {
                if (e.target.checked) {
                  setTexto("");
                  setError(null);
                  onChange(null);
                } else cambiar("0");
              }}
            />
            No sé
          </label>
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
      {error && <p className="text-xs font-medium text-semaforo-rojo">{error}</p>}
    </div>
  );
}
