"use client";
import { ReglasList } from "@/components/mype/Resultados";
import { PageHeader } from "@/components/PageHeader";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useEvaluacionMype } from "@/lib/hooks";

const TEMAS = [
  {
    t: "Ordenar mis cuentas",
    p: [
      "Anote cada día lo que entra y lo que sale: en cuaderno o en «Mis cuentas».",
      "Separe una cajita o cuenta solo para el negocio.",
      "Págate un sueldo fijo en vez de sacar dinero cuando falta.",
      "Una vez al mes, arme su balance: lo que tiene (mercadería, equipos) y lo que debe.",
    ],
  },
  {
    t: "Vender más y marketing digital",
    p: [
      "Use WhatsApp Business con catálogo, fotos claras y precios.",
      "Publique en Facebook o Instagram sus productos y trabajos a pedido.",
      "Venda a otras ciudades con envíos: no dependa solo del cliente local o del turista.",
      "Pida a sus clientes que lo recomienden; ofrezca un detalle por referido.",
    ],
  },
  {
    t: "Temporada alta y temporada baja",
    p: [
      "Anote en qué meses vende más y en cuáles menos.",
      "En temporada alta, guarde una parte para pagar cuotas y gastos de los meses bajos.",
      "Si pide un crédito, pida que las cuotas se ajusten a su temporada: use «Calendario de pagos».",
    ],
  },
  {
    t: "Proveedores y materia prima",
    p: [
      "No dependa de un solo proveedor: tenga al menos uno alterno y pruebe su calidad.",
      "Guarde un stock mínimo de materia prima antes de los meses de riesgo.",
      "Antes de cambiar de proveedor, pida una muestra: la calidad del producto final (por ejemplo, del chocolate) puede cambiar.",
      "Si un pedido se puede atrasar, avise al cliente antes; así no pierde la confianza.",
    ],
  },
  {
    t: "Prepararse para la sequía y El Niño",
    p: [
      "Calcule cuánto le costaría un riego de emergencia o un transporte más caro.",
      "Pregunte en su municipalidad o agencia agraria por proyectos de riego tecnificado o reservorios.",
      "Pregunte por seguros (agrario, multirriesgo) y lea qué NO cubren.",
      "Arme un plan simple: quién avisa a los clientes, qué gastos se postergan, de dónde sale el dinero.",
    ],
  },
  {
    t: "Costos y precios",
    p: [
      "Calcule el costo de cada producto: insumos + mano de obra + parte de los gastos fijos.",
      "Si sube el combustible o la materia prima, revise sus precios.",
      "Revise cada mes sus 3 gastos más grandes.",
    ],
  },
  {
    t: "Crecer: nuevos productos y servicios",
    p: [
      "Piense en el siguiente paso: de vender (comercio) a ofrecer un servicio, y de ahí a producir.",
      "Ofrezca lo que ya sabe hacer como servicio: capacitaciones, mantenimiento, diseños a pedido.",
      "Una emergencia también cambia lo que la gente necesita: pregunte a sus clientes qué buscan en esos meses.",
    ],
  },
  {
    t: "Usar el celular para su negocio",
    p: [
      "Empiece por una cosa: WhatsApp Business con catálogo, o anotar sus ventas en esta app.",
      "Pida a un familiar joven o a su municipalidad una capacitación corta en redes sociales.",
      "Cobre con billetera digital: le deja un historial que ayuda cuando pide un crédito.",
    ],
  },
  {
    t: "Apoyos y programas",
    p: [
      "PROCOMPITE: fondos concursables de gobiernos regionales y municipalidades para productores organizados. Pregunte cuándo abre la convocatoria.",
      "COREMYPE (Consejo Regional de la MYPE): espacio para llevar los pedidos de las MYPE al Estado.",
      "Muchos negocios no acceden a un apoyo solo por no enterarse: pregunte en su municipalidad y en su gremio.",
      "Requisitos y fechas cambian: confírmelos siempre en la fuente oficial.",
    ],
  },
  {
    t: "Créditos y deudas",
    p: [
      "Pida solo lo que puede pagar incluso si le va mal.",
      "Compare la TCEA (costo total), no solo la cuota.",
      "Si no puede pagar, hable con su entidad ANTES de atrasarse.",
    ],
  },
];

export default function AsesoramientoPage() {
  const ev = useEvaluacionMype();
  return (
    <>
      <PageHeader
        vista="asesoramiento"
        titulo="Consejos para su negocio"
        descripcion="Consejos prácticos según sus números. Lea primero los de «Para su caso»."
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
            <details key={x.t} className="rounded-xl border border-linea bg-white p-4">
              <summary className="cursor-pointer text-[17px] font-semibold">{x.t}</summary>
              <ul className="mt-2 list-disc pl-5 text-[15px]">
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
