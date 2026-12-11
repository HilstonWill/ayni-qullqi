"use client";
import { Movimientos } from "@/components/mype/Movimientos";
import { PageHeader } from "@/components/PageHeader";

export default function GastosPage() {
  return (
    <>
      <PageHeader
        vista="gastos"
        titulo="Salidas (gastos)"
        descripcion="Su cuaderno de gastos. Anote cada pago; con «Usar promedio» actualiza sus 5 datos."
      />
      <Movimientos tipo="gastos" />
    </>
  );
}
