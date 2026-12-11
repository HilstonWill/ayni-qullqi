"use client";
// Efectos de la portada: mosaico que se arma, parallax al hacer scroll e inclinación 3D con el puntero.
// Todos respetan «prefers-reduced-motion»: con movimiento reducido la imagen aparece armada y quieta.
import { useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { cn } from "@/lib/utils";
import { EscenaAlpaca, EscenaAndes, EscenaCacao, EscenaTelar, type Escena } from "./Escenas";

const ESCENAS: Record<NombreEscena, Escena> = { andes: EscenaAndes, cacao: EscenaCacao, telar: EscenaTelar, alpaca: EscenaAlpaca };
export type NombreEscena = "andes" | "cacao" | "telar" | "alpaca";

/** Fotos de cada escena (public/fotos). Si una falta, se usa el dibujo SVG. `pos`: qué parte de la foto se prioriza al recortar. */
const FOTOS: Partial<Record<NombreEscena, { src: string; alt: string; pos: string }>> = {
  andes: { src: "/fotos/paisaje.jpg", alt: "Machu Picchu y los Andes de Cusco", pos: "center 60%" },
  cacao: { src: "/fotos/cacao.webp", alt: "Mazorcas, granos de cacao y chocolate", pos: "center" },
  telar: { src: "/fotos/telar.jpg", alt: "Manos tejiendo en un telar de madera", pos: "center 55%" },
  alpaca: { src: "/fotos/alpaca.webp", alt: "Prendas y ovillos de fibra de alpaca junto a un telar", pos: "center 65%" },
};

/** Contenido de la escena: la foto si existe, si no el dibujo. */
function Contenido({ escena, uid, decorativa }: { escena: NombreEscena; uid: string; decorativa: boolean }) {
  const foto = FOTOS[escena];
  if (foto) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={foto.src} alt={decorativa ? "" : foto.alt} draggable={false} className="h-full w-full select-none object-cover" style={{ objectPosition: foto.pos }} />;
  }
  const E = ESCENAS[escena];
  return <E uid={uid} />;
}

function useMovimientoReducido() {
  const [reducido, setReducido] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReducido(mq.matches);
    const f = () => setReducido(mq.matches);
    mq.addEventListener("change", f);
    return () => mq.removeEventListener("change", f);
  }, []);
  return reducido;
}

/** Número pseudoaleatorio fijo por índice (−1 a 1): el mosaico se dispersa igual en cada visita. */
const azar = (i: number, k: number) => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return (x - Math.floor(x)) * 2 - 1;
};

/**
 * Dibuja una escena partida en `columnas × filas` fragmentos que llegan desde el fondo y se unen.
 */
export function Mosaico({
  escena,
  columnas = 4,
  filas = 4,
  retraso = 0,
  className,
  redondeo = "1.5rem",
}: {
  escena: NombreEscena;
  columnas?: number;
  filas?: number;
  retraso?: number;
  className?: string;
  redondeo?: string;
}) {
  const uid = useId().replace(/:/g, "");
  const ref = useRef<HTMLDivElement>(null);
  const reducido = useMovimientoReducido();
  const [unido, setUnido] = useState(false);
  const [completo, setCompleto] = useState(false);
  const total = columnas * filas;
  const duracion = 1100;
  const paso = 55;

  useEffect(() => {
    if (reducido) {
      setUnido(true);
      setCompleto(true);
      return;
    }
    const el = ref.current;
    if (!el) return;
    // Se arma cada vez que entra en pantalla y se vuelve a dispersar al salir: así el efecto se repite al regresar.
    let t1: number | undefined;
    let t2: number | undefined;
    const limpiar = () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
    };
    const io = new IntersectionObserver(
      (entradas) => {
        const e = entradas[entradas.length - 1]!;
        limpiar();
        if (e.isIntersecting) {
          t1 = window.setTimeout(() => setUnido(true), retraso + 60);
          t2 = window.setTimeout(() => setCompleto(true), retraso + 60 + duracion + total * paso);
        } else {
          setCompleto(false);
          setUnido(false);
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => {
      io.disconnect();
      limpiar();
    };
  }, [reducido, retraso, total]);

  // Orden de llegada: del centro hacia afuera.
  const orden = Array.from({ length: total }, (_, i) => i).sort((a, b) => {
    const d = (i: number) => Math.hypot((i % columnas) - (columnas - 1) / 2, Math.floor(i / columnas) - (filas - 1) / 2);
    return d(a) - d(b);
  });

  return (
    <div ref={ref} className={cn("relative", className)} style={{ transformStyle: "preserve-3d" }}>
      {Array.from({ length: total }, (_, i) => {
        const c = i % columnas;
        const f = Math.floor(i / columnas);
        const esquina: CSSProperties = {
          borderTopLeftRadius: c === 0 && f === 0 ? redondeo : 0,
          borderTopRightRadius: c === columnas - 1 && f === 0 ? redondeo : 0,
          borderBottomLeftRadius: c === 0 && f === filas - 1 ? redondeo : 0,
          borderBottomRightRadius: c === columnas - 1 && f === filas - 1 ? redondeo : 0,
        };
        const disperso = `translate3d(${azar(i, 1) * 140}px, ${azar(i, 2) * 120}px, ${-260 - Math.abs(azar(i, 3)) * 420}px) rotateX(${azar(i, 4) * 70}deg) rotateY(${azar(i, 5) * 70}deg) rotateZ(${azar(i, 6) * 25}deg)`;
        return (
          <div
            key={i}
            className="absolute overflow-hidden"
            style={{
              ...esquina,
              left: `${(c * 100) / columnas}%`,
              top: `${(f * 100) / filas}%`,
              width: `calc(${100 / columnas}% + 1px)`,
              height: `calc(${100 / filas}% + 1px)`,
              transform: unido ? "none" : disperso,
              opacity: unido ? 1 : 0,
              transition: reducido ? "none" : `transform ${duracion}ms cubic-bezier(.2,.8,.2,1) ${orden.indexOf(i) * paso}ms, opacity ${duracion * 0.6}ms ease ${orden.indexOf(i) * paso}ms`,
              visibility: completo ? "hidden" : "visible",
            }}
          >
            <div className="absolute" style={{ width: `${columnas * 100}%`, height: `${filas * 100}%`, left: `${-c * 100}%`, top: `${-f * 100}%` }}>
              <Contenido escena={escena} uid={`${uid}-${i}`} decorativa />
            </div>
          </div>
        );
      })}
      {/* Imagen entera, encima, cuando el mosaico ya se unió (evita costuras entre fragmentos). */}
      <div className="absolute inset-0 overflow-hidden" style={{ borderRadius: redondeo, opacity: completo ? 1 : 0, transition: "opacity 300ms ease" }}>
        <Contenido escena={escena} uid={`${uid}-entera`} decorativa={false} />
      </div>
    </div>
  );
}

/**
 * Mueve su contenido con el scroll a `velocidad` (0 = fijo, 0.3 = más lento que la página, negativo = sube).
 * `relativo`: calcula el desplazamiento según la posición del elemento en la pantalla (para secciones de más abajo).
 */
export function Parallax({ velocidad, relativo = false, className, children }: { velocidad: number; relativo?: boolean; className?: string; children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducido = useMovimientoReducido();
  useEffect(() => {
    if (reducido) return;
    const el = ref.current;
    if (!el) return;
    let raf = 0;
    const mover = () => {
      raf = 0;
      let y: number;
      if (relativo) {
        const r = el.parentElement?.getBoundingClientRect() ?? el.getBoundingClientRect();
        y = (r.top + r.height / 2 - window.innerHeight / 2) * velocidad;
      } else {
        y = window.scrollY * velocidad;
      }
      el.style.transform = `translate3d(0, ${y.toFixed(1)}px, 0)`;
    };
    const pedir = () => {
      if (!raf) raf = requestAnimationFrame(mover);
    };
    mover();
    window.addEventListener("scroll", pedir, { passive: true });
    window.addEventListener("resize", pedir);
    return () => {
      window.removeEventListener("scroll", pedir);
      window.removeEventListener("resize", pedir);
      cancelAnimationFrame(raf);
    };
  }, [velocidad, relativo, reducido]);
  return (
    <div ref={ref} className={className} style={{ willChange: reducido ? undefined : "transform" }}>
      {children}
    </div>
  );
}

/** Inclina su contenido en 3D siguiendo el puntero. Los hijos con `translateZ` se separan en capas de profundidad. */
export function Inclinacion({ className, children, maximo = 10 }: { className?: string; children: ReactNode; maximo?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducido = useMovimientoReducido();
  const mover = (e: React.PointerEvent) => {
    if (reducido || e.pointerType === "touch") return;
    const el = ref.current;
    if (!el) return;
    const r = el.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    el.style.transform = `rotateX(${(-y * maximo).toFixed(2)}deg) rotateY(${(x * maximo).toFixed(2)}deg)`;
  };
  const soltar = () => {
    if (ref.current) ref.current.style.transform = "rotateX(0deg) rotateY(0deg)";
  };
  return (
    <div className={className} style={{ perspective: "1400px" }} onPointerMove={mover} onPointerLeave={soltar}>
      <div ref={ref} className="relative h-full w-full transition-transform duration-300 ease-out" style={{ transformStyle: "preserve-3d" }}>
        {children}
      </div>
    </div>
  );
}

/** Aparece subiendo cuando entra en pantalla. */
export function Aparecer({ children, retraso = 0, className }: { children: ReactNode; retraso?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const reducido = useMovimientoReducido();
  const [visto, setVisto] = useState(false);
  useEffect(() => {
    if (reducido) return setVisto(true);
    const el = ref.current;
    if (!el) return;
    // Se reinicia al salir de pantalla para repetir la animación al volver.
    const io = new IntersectionObserver((e) => setVisto(e[e.length - 1]!.isIntersecting), { threshold: 0.12 });
    io.observe(el);
    return () => io.disconnect();
  }, [reducido]);
  return (
    <div
      ref={ref}
      className={className}
      style={{
        opacity: visto ? 1 : 0,
        transform: visto ? "none" : "translate3d(0, 28px, 0)",
        transition: `opacity 700ms ease ${retraso}ms, transform 700ms cubic-bezier(.2,.8,.2,1) ${retraso}ms`,
      }}
    >
      {children}
    </div>
  );
}
