"use client";
import { Movimientos } from "@/components/mype/Movimientos";
import { PageHeader } from "@/components/PageHeader";

export default function VentasPage() {
  return (
    <>
      <PageHeader
        vista="ventas"
        titulo="Entradas (ventas)"
        descripcion="Su cuaderno de ventas. Anote cada venta; con «Usar promedio» actualiza sus 5 datos."
      />
      <Movimientos tipo="ventas" />
    </>
  );
}
