"use client";
import { Movimientos } from "@/components/mype/Movimientos";
import { PageHeader } from "@/components/PageHeader";

export default function GastosPage() {
  return (
    <>
      <PageHeader escena="cacao"
        vista="gastos"
        titulo="Salidas (gastos)"
        descripcion="Anote cada pago."
      />
      <Movimientos tipo="gastos" />
    </>
  );
}
