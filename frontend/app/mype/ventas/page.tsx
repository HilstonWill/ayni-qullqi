"use client";
import { Movimientos } from "@/components/mype/Movimientos";
import { PageHeader } from "@/components/PageHeader";

export default function VentasPage() {
  return (
    <>
      <PageHeader
        vista="ventas"
        titulo="Ventas"
        descripcion="Registro diario local con filtros y exportación CSV. Los movimientos no se suman a sus datos declarados: puede usar su promedio para reemplazarlos."
      />
      <Movimientos tipo="ventas" />
    </>
  );
}
