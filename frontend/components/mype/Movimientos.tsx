"use client";
import { soles } from "@ayni/financial-engine";
import { Download, Pencil, Plus, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form";
import { toast } from "@/components/ui/toast";
import { aCsv } from "@/lib/csv";
import { cn, descargarArchivo } from "@/lib/utils";
import { useMype, type MetodoPago, type Movimiento } from "@/store/mype";

const CATEGORIAS = {
  ventas: ["Venta al contado", "Venta al crédito", "Servicio", "Otro ingreso"],
  gastos: ["Insumos / mercadería", "Alquiler", "Sueldos", "Luz, agua, internet", "Transporte", "Cuota de crédito", "Impuestos", "Otro gasto"],
};
const METODOS: Record<MetodoPago, string> = { efectivo: "Efectivo", billetera: "Billetera digital", transferencia: "Transferencia", tarjeta: "Tarjeta", otro: "Otro" };
const hoyLima = () => new Intl.DateTimeFormat("en-CA", { timeZone: "America/Lima" }).format(new Date());
const nuevoId = () => (typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : String(Date.now() + Math.random()));

export function Movimientos({ tipo }: { tipo: "ventas" | "gastos" }) {
  const lista = useMype((s) => s[tipo]);
  const guardar = useMype((s) => s.guardarMovimiento);
  const borrar = useMype((s) => s.borrarMovimiento);
  const setEntrada = useMype((s) => s.setEntrada);
  const esVenta = tipo === "ventas";
  const vacio = (): Movimiento => ({
    id: nuevoId(),
    fecha: hoyLima(),
    concepto: "",
    categoria: CATEGORIAS[tipo][0]!,
    importe: 0,
    metodo: "efectivo",
    estado: esVenta ? "cobrado" : "pagado",
    ...(esVenta ? {} : { tipo: "variable" as const }),
  });
  const [form, setForm] = useState<Movimiento>(vacio);
  const [editando, setEditando] = useState(false);
  const [borrarId, setBorrarId] = useState<string | null>(null);
  const [filtro, setFiltro] = useState({ texto: "", categoria: "", estado: "", mes: "" });

  const filtrados = useMemo(
    () =>
      lista
        .filter(
          (m) =>
            (!filtro.texto || m.concepto.toLowerCase().includes(filtro.texto.toLowerCase())) &&
            (!filtro.categoria || m.categoria === filtro.categoria) &&
            (!filtro.estado || m.estado === filtro.estado) &&
            (!filtro.mes || m.fecha.startsWith(filtro.mes)),
        )
        .sort((a, b) => b.fecha.localeCompare(a.fecha)),
    [lista, filtro],
  );
  const total = filtrados.reduce((a, m) => a + m.importe, 0);
  const meses = [...new Set(lista.map((m) => m.fecha.slice(0, 7)))].sort().reverse();

  const enviar = (ev: React.FormEvent) => {
    ev.preventDefault();
    if (!form.concepto.trim() || !(form.importe > 0)) return toast("Complete concepto e importe", "El importe debe ser mayor que 0.", "info");
    guardar(tipo, { ...form, concepto: form.concepto.trim().slice(0, 80) });
    toast(editando ? "Movimiento actualizado" : "Movimiento guardado", "Solo en este dispositivo.");
    setForm(vacio());
    setEditando(false);
  };

  // Promedio mensual registrado: REEMPLAZA el dato declarado (no se suma, para no duplicar).
  const promedioMensual = useMemo(() => {
    const base = esVenta ? lista : lista.filter((m) => m.tipo === "fijo");
    const porMes = new Map<string, number>();
    for (const m of base) porMes.set(m.fecha.slice(0, 7), (porMes.get(m.fecha.slice(0, 7)) ?? 0) + m.importe);
    return porMes.size ? [...porMes.values()].reduce((a, b) => a + b, 0) / porMes.size : null;
  }, [lista, esVenta]);

  return (
    <div className="grid gap-5 lg:grid-cols-[380px_1fr]">
      <Card>
        <CardHeader>
          <CardTitle>{editando ? "Editar" : "Nuevo"} {esVenta ? "ingreso" : "gasto"}</CardTitle>
          <CardDescription>Se guarda solo en este dispositivo.</CardDescription>
        </CardHeader>
        <CardContent>
          <form className="grid gap-3" onSubmit={enviar}>
            <div className="grid gap-1">
              <Label htmlFor="fecha">Fecha</Label>
              <Input id="fecha" type="date" value={form.fecha} max={hoyLima()} onChange={(e) => setForm({ ...form, fecha: e.target.value })} required />
            </div>
            <div className="grid gap-1">
              <Label htmlFor="concepto">Concepto</Label>
              <Input id="concepto" maxLength={80} value={form.concepto} onChange={(e) => setForm({ ...form, concepto: e.target.value })} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="grid gap-1">
                <Label htmlFor="cat">Categoría</Label>
                <Select id="cat" value={form.categoria} onChange={(e) => setForm({ ...form, categoria: e.target.value })}>
                  {CATEGORIAS[tipo].map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </Select>
              </div>
              <div className="grid gap-1">
                <Label htmlFor="imp">Importe (S/)</Label>
                <Input
                  id="imp"
                  inputMode="decimal"
                  value={form.importe || ""}
                  onChange={(e) => {
                    const n = Number(e.target.value.replace(",", "."));
                    if (Number.isFinite(n) && n >= 0) setForm({ ...form, importe: Math.round(n * 100) / 100 });
                  }}
                  required
                />
              </div>
              <div className="grid gap-1">
                <Label htmlFor="met">Método</Label>
                <Select id="met" value={form.metodo} onChange={(e) => setForm({ ...form, metodo: e.target.value as MetodoPago })}>
                  {Object.entries(METODOS).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </Select>
              </div>
              <div className="grid gap-1">
                <Label htmlFor="est">Estado</Label>
                <Select id="est" value={form.estado} onChange={(e) => setForm({ ...form, estado: e.target.value as Movimiento["estado"] })}>
                  <option value={esVenta ? "cobrado" : "pagado"}>{esVenta ? "Cobrado" : "Pagado"}</option>
                  <option value="pendiente">Pendiente</option>
                </Select>
              </div>
              {!esVenta && (
                <div className="col-span-2 grid gap-1">
                  <Label htmlFor="tipo">Tipo de gasto</Label>
                  <Select id="tipo" value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value as "fijo" | "variable" })}>
                    <option value="variable">Variable (sube con la venta)</option>
                    <option value="fijo">Fijo (se paga igual)</option>
                  </Select>
                </div>
              )}
            </div>
            <div className="flex gap-2">
              <Button type="submit" className="flex-1">
                <Plus /> {editando ? "Guardar cambios" : "Agregar"}
              </Button>
              {editando && (
                <Button
                  type="button"
                  variant="ghost"
                  onClick={() => {
                    setForm(vacio());
                    setEditando(false);
                  }}
                >
                  Cancelar
                </Button>
              )}
            </div>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row flex-wrap items-center justify-between gap-2">
          <div>
            <CardTitle>{esVenta ? "Ventas registradas" : "Gastos registrados"}</CardTitle>
            <CardDescription>
              {filtrados.length} movimientos · total {soles(total, 2)}
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            {promedioMensual !== null && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  setEntrada(esVenta ? { ventasMensuales: Math.round(promedioMensual) } : { costosFijosMensuales: Math.round(promedioMensual) });
                  toast("Dato declarado actualizado", `${esVenta ? "Ventas" : "Gastos fijos"}: ${soles(promedioMensual)} (reemplaza, no suma).`);
                }}
              >
                Usar promedio ({soles(promedioMensual)}/mes)
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              disabled={!filtrados.length}
              onClick={() => descargarArchivo(`${tipo}-qullqi-masi.csv`, aCsv(filtrados as unknown as Array<Record<string, unknown>>, ["fecha", "concepto", "categoria", "importe", "metodo", "estado", ...(esVenta ? [] : ["tipo"])]), "text/csv;charset=utf-8")}
            >
              <Download /> CSV
            </Button>
          </div>
        </CardHeader>
        <CardContent className="grid gap-3">
          <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
            <Input placeholder="Buscar concepto" value={filtro.texto} onChange={(e) => setFiltro({ ...filtro, texto: e.target.value })} aria-label="Buscar" />
            <Select value={filtro.categoria} onChange={(e) => setFiltro({ ...filtro, categoria: e.target.value })} aria-label="Categoría">
              <option value="">Todas las categorías</option>
              {CATEGORIAS[tipo].map((c) => (
                <option key={c}>{c}</option>
              ))}
            </Select>
            <Select value={filtro.estado} onChange={(e) => setFiltro({ ...filtro, estado: e.target.value })} aria-label="Estado">
              <option value="">Todos los estados</option>
              <option value={esVenta ? "cobrado" : "pagado"}>{esVenta ? "Cobrado" : "Pagado"}</option>
              <option value="pendiente">Pendiente</option>
            </Select>
            <Select value={filtro.mes} onChange={(e) => setFiltro({ ...filtro, mes: e.target.value })} aria-label="Mes">
              <option value="">Todos los meses</option>
              {meses.map((m) => (
                <option key={m}>{m}</option>
              ))}
            </Select>
          </div>
          {filtrados.length === 0 ? (
            <p className="rounded-xl bg-arena p-4 text-sm text-tinta-suave">Sin movimientos. Agregue el primero con el formulario.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs text-tinta-suave">
                  <tr>
                    <th className="py-2">Fecha</th>
                    <th>Concepto</th>
                    <th className="hidden md:table-cell">Categoría</th>
                    <th className="text-right">Importe</th>
                    <th className="hidden sm:table-cell">Estado</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filtrados.map((m) => (
                    <tr key={m.id} className="border-t border-linea">
                      <td className="py-2 tabular">{m.fecha}</td>
                      <td>
                        {m.concepto}
                        {m.tipo && <span className="ml-1 text-xs text-tinta-tenue">({m.tipo})</span>}
                      </td>
                      <td className="hidden md:table-cell">{m.categoria}</td>
                      <td className="tabular text-right font-semibold">{soles(m.importe, 2)}</td>
                      <td className="hidden sm:table-cell">
                        <span className={cn("rounded-full px-2 py-0.5 text-xs", m.estado === "pendiente" ? "bg-oro-light" : "bg-andino-light")}>{m.estado}</span>
                      </td>
                      <td className="whitespace-nowrap text-right">
                        {borrarId === m.id ? (
                          <>
                            <Button
                              size="sm"
                              variant="destructive"
                              onClick={() => {
                                borrar(tipo, m.id);
                                setBorrarId(null);
                              }}
                            >
                              Borrar
                            </Button>
                            <Button size="sm" variant="ghost" onClick={() => setBorrarId(null)}>
                              No
                            </Button>
                          </>
                        ) : (
                          <>
                            <Button
                              size="icon"
                              variant="ghost"
                              aria-label="Editar"
                              onClick={() => {
                                setForm(m);
                                setEditando(true);
                              }}
                            >
                              <Pencil />
                            </Button>
                            <Button size="icon" variant="ghost" aria-label="Borrar" onClick={() => setBorrarId(m.id)}>
                              <Trash2 />
                            </Button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
