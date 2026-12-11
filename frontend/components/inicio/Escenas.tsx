// Ilustraciones propias (SVG) de la portada. Sin fotos de terceros: se pueden reemplazar por fotos propias de los negocios.
// Cada escena recibe `uid` para que sus degradados no choquen cuando se dibuja varias veces (mosaico).

export type Escena = (props: { uid: string }) => React.JSX.Element;

/** Paisaje andino al amanecer: nevado, cerros, andenes y el sol. 600 × 480. */
export const EscenaAndes: Escena = ({ uid }) => (
  <svg viewBox="0 0 600 480" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
    <defs>
      <linearGradient id={`${uid}-cielo`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#1E3A8A" />
        <stop offset="0.55" stopColor="#3B82F6" />
        <stop offset="1" stopColor="#BFDBFE" />
      </linearGradient>
      <radialGradient id={`${uid}-sol`} cx="0.5" cy="0.5" r="0.5">
        <stop offset="0" stopColor="#FDE68A" />
        <stop offset="0.45" stopColor="#F5B83D" />
        <stop offset="1" stopColor="#F5B83D" stopOpacity="0" />
      </radialGradient>
      <linearGradient id={`${uid}-nevado`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#334E9B" />
        <stop offset="1" stopColor="#1E3A8A" />
      </linearGradient>
    </defs>
    <rect width="600" height="480" fill={`url(#${uid}-cielo)`} />
    <circle cx="418" cy="168" r="120" fill={`url(#${uid}-sol)`} opacity="0.9" />
    <circle cx="418" cy="168" r="44" fill="#FDE68A" />
    {/* nubes */}
    <g fill="#fff" opacity="0.35">
      <ellipse cx="120" cy="96" rx="70" ry="12" />
      <ellipse cx="168" cy="86" rx="40" ry="10" />
      <ellipse cx="520" cy="70" rx="56" ry="9" />
    </g>
    {/* nevado */}
    <path d="M-10 300 L120 170 L170 205 L250 120 L330 210 L380 180 L470 250 L610 200 L610 480 L-10 480Z" fill={`url(#${uid}-nevado)`} />
    <path d="M250 120 L285 158 L270 156 L256 170 L240 152 L224 160Z" fill="#F8FAFC" />
    <path d="M120 170 L142 192 L128 190 L116 200 L104 186Z" fill="#F8FAFC" />
    <path d="M380 180 L400 196 L388 196 L378 204 L368 194Z" fill="#F8FAFC" />
    {/* cerros */}
    <path d="M-10 330 Q90 250 200 300 T400 290 T610 300 L610 480 L-10 480Z" fill="#0F766E" />
    <path d="M-10 360 Q120 300 260 340 T520 330 T610 336 L610 480 L-10 480Z" fill="#115E59" />
    {/* andenes */}
    <g fill="none" strokeLinecap="round">
      <path d="M40 392 Q200 352 360 384 T600 372" stroke="#15803D" strokeWidth="22" />
      <path d="M20 420 Q190 384 350 414 T600 404" stroke="#16A34A" strokeWidth="22" />
      <path d="M0 448 Q180 414 340 444 T600 436" stroke="#22A06B" strokeWidth="22" />
      <path d="M0 476 Q170 446 330 474 T600 468" stroke="#15803D" strokeWidth="22" />
    </g>
    <g stroke="#0B5132" strokeWidth="2" opacity="0.35" fill="none">
      <path d="M40 403 Q200 363 360 395 T600 383" />
      <path d="M20 431 Q190 395 350 425 T600 415" />
      <path d="M0 459 Q180 425 340 455 T600 447" />
    </g>
    {/* casita de adobe */}
    <g transform="translate(452 330)">
      <rect x="0" y="14" width="46" height="30" fill="#C2410C" />
      <path d="M-6 16 L23 -4 L52 16Z" fill="#7C2D12" />
      <rect x="18" y="26" width="10" height="18" fill="#431407" />
    </g>
  </svg>
);

/** Cacao y chocolate. 400 × 300. */
export const EscenaCacao: Escena = ({ uid }) => (
  <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
    <defs>
      <linearGradient id={`${uid}-fondo`} x1="0" y1="0" x2="1" y2="1">
        <stop offset="0" stopColor="#ECFDF5" />
        <stop offset="1" stopColor="#CCFBF1" />
      </linearGradient>
      <linearGradient id={`${uid}-mazorca`} x1="0" y1="0" x2="1" y2="0">
        <stop offset="0" stopColor="#B45309" />
        <stop offset="0.5" stopColor="#F59E0B" />
        <stop offset="1" stopColor="#B45309" />
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill={`url(#${uid}-fondo)`} />
    <circle cx="330" cy="60" r="90" fill="#99F6E4" opacity="0.5" />
    {/* rama */}
    <path d="M-10 70 Q140 40 260 90 T420 80" stroke="#78350F" strokeWidth="12" fill="none" strokeLinecap="round" />
    {/* hojas */}
    <g fill="#15803D">
      <path d="M60 58 Q90 10 140 30 Q100 60 60 58Z" />
      <path d="M200 70 Q240 20 290 52 Q240 84 200 70Z" />
      <path d="M300 88 Q350 120 390 96 Q340 66 300 88Z" fill="#16A34A" />
    </g>
    {/* mazorcas */}
    {[
      [110, 150, -8],
      [190, 165, 6],
      [270, 150, -4],
    ].map(([x, y, r]) => (
      <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
        <line x1="0" y1="-78" x2="0" y2="-54" stroke="#78350F" strokeWidth="5" />
        <ellipse cx="0" cy="0" rx="30" ry="58" fill={`url(#${uid}-mazorca)`} />
        <g stroke="#92400E" strokeWidth="2" fill="none" opacity="0.7">
          <path d="M-14 -50 Q-20 0 -14 50" />
          <path d="M0 -58 L0 58" />
          <path d="M14 -50 Q20 0 14 50" />
        </g>
      </g>
    ))}
    {/* tableta de chocolate */}
    <g transform="translate(250 220) rotate(-8)">
      <rect x="0" y="0" width="140" height="80" rx="8" fill="#3F1D0B" />
      {[0, 1, 2, 3].map((c) =>
        [0, 1].map((f) => <rect key={`${c}-${f}`} x={8 + c * 33} y={8 + f * 34} width="27" height="28" rx="4" fill="#5B2A12" />),
      )}
    </g>
  </svg>
);

/** Telar y tejido. 400 × 300. */
export const EscenaTelar: Escena = ({ uid }) => {
  const colores = ["#1D4ED8", "#0F766E", "#F5B83D", "#B42318"];
  return (
    <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
      <defs>
        <linearGradient id={`${uid}-fondo`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#EFF6FF" />
          <stop offset="1" stopColor="#DBEAFE" />
        </linearGradient>
      </defs>
      <rect width="400" height="300" fill={`url(#${uid}-fondo)`} />
      {/* marco del telar */}
      <g stroke="#78350F" strokeWidth="12" strokeLinecap="round">
        <line x1="70" y1="20" x2="70" y2="290" />
        <line x1="330" y1="20" x2="330" y2="290" />
        <line x1="50" y1="40" x2="350" y2="40" />
        <line x1="50" y1="270" x2="350" y2="270" />
      </g>
      {/* hilos de urdimbre */}
      <g stroke="#94A3B8" strokeWidth="1.5">
        {Array.from({ length: 26 }, (_, i) => (
          <line key={i} x1={86 + i * 9.4} y1="46" x2={86 + i * 9.4} y2="120" />
        ))}
      </g>
      {/* tejido con rombos */}
      <g>
        {Array.from({ length: 6 }, (_, f) => (
          <rect key={f} x="80" y={120 + f * 24} width="240" height="24" fill={colores[f % 4]} />
        ))}
        {Array.from({ length: 6 }, (_, f) =>
          Array.from({ length: 10 }, (_, c) => (
            <path
              key={`${f}-${c}`}
              d={`M${92 + c * 24} ${132 + f * 24} l12 -9 l12 9 l-12 9z`}
              fill={f % 2 ? "#F8FAFC" : "#FDE68A"}
              opacity="0.9"
            />
          )),
        )}
      </g>
      {/* lanzadera */}
      <g transform="translate(120 100) rotate(-6)">
        <rect x="0" y="0" width="160" height="14" rx="7" fill="#A16207" />
        <ellipse cx="80" cy="7" rx="22" ry="5" fill="#F5B83D" />
      </g>
    </svg>
  );
};

/** Alpaca y turismo. 400 × 300. */
export const EscenaAlpaca: Escena = ({ uid }) => (
  <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMid slice" className="h-full w-full" aria-hidden>
    <defs>
      <linearGradient id={`${uid}-cielo`} x1="0" y1="0" x2="0" y2="1">
        <stop offset="0" stopColor="#BFDBFE" />
        <stop offset="1" stopColor="#EFF6FF" />
      </linearGradient>
    </defs>
    <rect width="400" height="300" fill={`url(#${uid}-cielo)`} />
    <circle cx="80" cy="70" r="30" fill="#FDE68A" />
    <path d="M-10 190 L90 110 L150 150 L230 80 L320 150 L410 120 L410 300 L-10 300Z" fill="#93C5FD" />
    <path d="M230 80 L252 100 L240 100 L230 110 L220 98Z" fill="#fff" />
    <path d="M-10 230 Q120 190 220 220 T410 210 L410 300 L-10 300Z" fill="#86EFAC" />
    <path d="M-10 260 Q140 230 260 256 T410 250 L410 300 L-10 300Z" fill="#4ADE80" />
    {/* alpaca */}
    <g transform="translate(200 150)" fill="#F8FAFC" stroke="#CBD5E1" strokeWidth="2">
      <ellipse cx="0" cy="60" rx="56" ry="34" />
      <rect x="28" y="-10" width="24" height="70" rx="12" />
      <ellipse cx="44" cy="-14" rx="20" ry="16" />
      <path d="M32 -28 l-4 -16 l10 10z M50 -28 l2 -16 l6 12z" />
      <rect x="-40" y="80" width="12" height="44" rx="6" />
      <rect x="-14" y="84" width="12" height="40" rx="6" />
      <rect x="14" y="84" width="12" height="40" rx="6" />
      <rect x="34" y="80" width="12" height="44" rx="6" />
    </g>
    <circle cx="252" cy="134" r="3" fill="#0F172A" />
    <path d="M258 144 q4 3 8 0" stroke="#0F172A" strokeWidth="2" fill="none" />
    {/* manta sobre el lomo */}
    <g transform="translate(170 188)">
      <rect x="0" y="0" width="56" height="22" rx="3" fill="#B42318" />
      <rect x="0" y="7" width="56" height="8" fill="#F5B83D" />
    </g>
  </svg>
);
