"use client";
import { ReglasList } from "@/components/mype/Resultados";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEvaluacionMype } from "@/lib/hooks";

const TEMAS = [
  {
    t: "Educación financiera",
    p: ["Separe una cuenta o cajita para el negocio.", "Págate un sueldo fijo en vez de sacar dinero cuando falta.", "Compare la TCEA (costo total) entre entidades, no solo la cuota."],
  },
  { t: "Costos", p: ["Calcule el costo de cada producto: insumos + mano de obra + parte de los gastos fijos.", "Revise cada mes los 3 gastos más grandes."] },
  { t: "Ventas y precios", p: ["Ponga precio con base en su costo real más un margen.", "Ofrezca combos o tamaños pequeños cuando la gente gasta menos."] },
  { t: "Marketing y publicidad", p: ["Use WhatsApp Business y redes con fotos claras y precios.", "Pida a sus clientes que lo recomienden; ofrezca un detalle por referido.", "Participe en ferias locales y programas de compras públicas."] },
  { t: "Continuidad del negocio", p: ["Tenga un proveedor alterno para sus insumos clave.", "Guarde copia de documentos importantes fuera del local.", "Defina qué hacer si debe cerrar 1 semana: quién avisa a clientes y qué gastos se postergan."] },
  { t: "Formalización", p: ["Avance por pasos: RUC, comprobantes, registros y cuenta empresarial.", "La formalización no es requisito para usar Ayni Qullqi."] },
];

export default function AsesoramientoPage() {
  const ev = useEvaluacionMype();
  return (
    <>
      <PageHeader
        vista="asesoramiento"
        titulo="Consejos para su negocio"
        descripcion="Recomendaciones con reglas fijas y transparentes a partir de sus datos. No se usa inteligencia artificial externa."
      />
      <div className="grid gap-5 lg:grid-cols-[1.2fr_1fr]">
        <Card>
          <CardHeader>
            <CardTitle>Para su caso</CardTitle>
          </CardHeader>
          <CardContent>
            <ReglasList reglas={ev.reglas} />
          </CardContent>
        </Card>
        <div className="grid content-start gap-3">
          {TEMAS.map((x) => (
            <details key={x.t} className="rounded-xl border border-linea bg-white p-3">
              <summary className="cursor-pointer font-semibold">{x.t}</summary>
              <ul className="mt-2 list-disc pl-5 text-sm">
                {x.p.map((p) => (
                  <li key={p}>{p}</li>
                ))}
              </ul>
            </details>
          ))}
        </div>
      </div>
    </>
  );
}
