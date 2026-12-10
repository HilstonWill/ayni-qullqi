/** Logo tipográfico "Ayni Qullqi": una gota de agua con una moneda (SVG propio, sin marcas reales). */
export function LogoIcon({ className = "h-8 w-8" }: { className?: string }) {
  return (
    <svg viewBox="0 0 40 40" className={className} aria-hidden="true">
      <path d="M20 3 C 13 13, 7 19, 7 26 a13 13 0 0 0 26 0 C 33 19, 27 13, 20 3 Z" fill="#1F7A4D" />
      <circle cx="20" cy="26" r="7.5" fill="#F6C453" stroke="#C2562D" strokeWidth="1.8" />
      <text x="20" y="29.6" textAnchor="middle" fontSize="9" fontWeight="800" fill="#C2562D" fontFamily="system-ui, sans-serif">
        S/
      </text>
    </svg>
  );
}

export function Logo({ compacto = false }: { compacto?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2">
      <LogoIcon />
      {!compacto && (
        <span className="font-display text-xl font-extrabold leading-none tracking-tight text-andino">
          Ayni <span className="text-terracota">Qullqi</span>
        </span>
      )}
    </span>
  );
}
