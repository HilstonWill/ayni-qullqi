"use client";
import { Movimientos } from "@/components/mype/Movimientos";
import { PageHeader } from "@/components/PageHeader";

export default function GastosPage() {
  return (
    <>
      <PageHeader
        vista="gastos"
        titulo="Gastos"
        descripcion="Registro diario local con filtros y exportación CSV. Los movimientos no se suman a sus datos declarados: puede usar su promedio para reemplazarlos."
      />
      <Movimientos tipo="gastos" />
    </>
  );
}
