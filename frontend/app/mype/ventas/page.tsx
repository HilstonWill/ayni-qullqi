"use client";
import { Movimientos } from "@/components/mype/Movimientos";
import { PageHeader } from "@/components/PageHeader";

export default function VentasPage() {
  return (
    <>
      <PageHeader
        vista="ventas"
        titulo="Entradas (ventas)"
        descripcion="Anote cada venta."
      />
      <Movimientos tipo="ventas" />
    </>
  );
}
