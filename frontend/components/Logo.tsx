/** Logo "Ayni Qullqi": gota de agua con una moneda (SVG propio, sin marcas reales). Igual que app/icon.svg. */
export function LogoIcon({ className = "h-9 w-9" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect width="64" height="64" rx="14" fill="#172554" />
      <path d="M32 9 C 23 22, 15 30, 15 39 a17 17 0 0 0 34 0 C 49 30, 41 22, 32 9 Z" fill="#1D4ED8" />
      <path d="M32 9 C 27 17, 22 23, 19 29" stroke="#60A5FA" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <circle cx="32" cy="40" r="10" fill="#F59E0B" stroke="#0D9488" strokeWidth="2.5" />
      <path d="M27.5 40 h9 M32 35.5 v9" stroke="#0F766E" strokeWidth="2.4" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ compacto = false, claro = false }: { compacto?: boolean; claro?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoIcon />
      {!compacto && (
        <span className="flex flex-col leading-none">
          <span className={`font-display text-[19px] font-bold tracking-tight ${claro ? "text-white" : "text-tinta"}`}>Ayni Qullqi</span>
          <span className={`mt-1 text-[11px] font-medium ${claro ? "text-white/70" : "text-tinta-tenue"}`}>Finanzas simples para su negocio</span>
        </span>
      )}
    </span>
  );
}
