/**
 * Four children learning together: a wheelchair user reading, a child with a hearing aid signing,
 * a child with a white cane, and a child using a picture-board tablet.
 */
export function HeroIllustration() {
  const ink = '#1c2a55';
  return (
    <svg viewBox="0 0 520 430" className="h-auto w-full max-w-full" role="img" aria-labelledby="hero-ill-title">
      <title id="hero-ill-title">
        Empat anak belajar bersama: anak di kursi roda membaca buku, anak dengan alat bantu dengar berbahasa isyarat,
        anak dengan hambatan penglihatan yang memakai tongkat putih, dan anak yang memakai tablet kartu gambar.
      </title>

      {/* backdrop */}
      <circle cx="270" cy="210" r="190" fill="var(--p-sky)" />
      <circle cx="430" cy="90" r="60" fill="var(--p-sun)" />
      <circle cx="90" cy="120" r="44" fill="var(--p-lilac)" />
      <rect x="40" y="360" width="460" height="34" rx="17" fill="var(--p-mint)" />

      {/* floating learning symbols */}
      <g className="rk-float rk-decor">
        <rect x="70" y="60" width="54" height="54" rx="14" fill="#fff" stroke={ink} strokeWidth="3" />
        <text x="97" y="99" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="32" fill="#0035AD">A</text>
      </g>
      <g className="rk-decor">
        <rect x="400" y="50" width="54" height="54" rx="14" fill="#fff" stroke={ink} strokeWidth="3" />
        <text x="427" y="89" textAnchor="middle" fontFamily="Fredoka, sans-serif" fontWeight="700" fontSize="32" fill="#D7263D">3</text>
        <path d="M300 48l7 14 15 2-11 10 3 15-14-7-14 7 3-15-11-10 15-2z" fill="#F4E11B" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      </g>

      {/* Child 1: wheelchair, reading */}
      <g>
        <circle cx="118" cy="335" r="44" fill="none" stroke={ink} strokeWidth="7" />
        <circle cx="118" cy="335" r="6" fill={ink} />
        <path d="M118 291v88M74 335h88" stroke={ink} strokeWidth="2.5" opacity="0.5" />
        <circle cx="178" cy="370" r="10" fill={ink} />
        <path d="M80 245v60h88l10 60" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="92" y="222" width="58" height="80" rx="24" fill="#5BA4F5" stroke={ink} strokeWidth="3" />
        <path d="M120 300h46v24" fill="none" stroke="#2F4A8A" strokeWidth="20" strokeLinecap="round" strokeLinejoin="round" />
        <circle cx="121" cy="196" r="27" fill="#8D5A3B" stroke={ink} strokeWidth="3" />
        <path d="M95 190c2-22 46-26 52 0-10-8-30-10-52 0z" fill="#2B1A12" />
        <circle cx="113" cy="200" r="2.6" fill={ink} /><circle cx="130" cy="200" r="2.6" fill={ink} />
        <path d="M114 210q7 6 14 0" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
        <path d="M130 258l28-14 30 6-30 14z" fill="#F4E11B" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        <path d="M158 244v20" stroke={ink} strokeWidth="2" />
        <circle cx="140" cy="258" r="8" fill="#8D5A3B" stroke={ink} strokeWidth="2.5" />
      </g>

      {/* Child 2: hearing aid, signing */}
      <g>
        <rect x="216" y="300" width="18" height="62" rx="9" fill="#2F4A8A" stroke={ink} strokeWidth="3" />
        <rect x="242" y="300" width="18" height="62" rx="9" fill="#2F4A8A" stroke={ink} strokeWidth="3" />
        <rect x="204" y="204" width="68" height="104" rx="26" fill="#F28C28" stroke={ink} strokeWidth="3" />
        <path d="M210 230l-26-30" stroke={ink} strokeWidth="14" strokeLinecap="round" />
        <path d="M210 230l-26-30" stroke="#F28C28" strokeWidth="8" strokeLinecap="round" />
        <circle cx="180" cy="194" r="10" fill="#E8B48A" stroke={ink} strokeWidth="2.5" />
        <path d="M266 232l24-26" stroke={ink} strokeWidth="14" strokeLinecap="round" />
        <path d="M266 232l24-26" stroke="#F28C28" strokeWidth="8" strokeLinecap="round" />
        <circle cx="294" cy="200" r="10" fill="#E8B48A" stroke={ink} strokeWidth="2.5" />
        <circle cx="238" cy="170" r="29" fill="#E8B48A" stroke={ink} strokeWidth="3" />
        <path d="M208 168c0-30 58-34 60 -2 -6-14-18-16-30-14-10 2-22 6-30 16z" fill="#3A2416" />
        <path d="M207 172c-4 10-2 24 4 30" fill="none" stroke="#3A2416" strokeWidth="8" strokeLinecap="round" />
        <path d="M266 168q9 0 8 12q-1 9-8 8" fill="#7B4FC9" stroke={ink} strokeWidth="2.5" />
        <circle cx="229" cy="174" r="2.6" fill={ink} /><circle cx="247" cy="174" r="2.6" fill={ink} />
        <path d="M230 184q8 7 16 0" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
        <path className="rk-decor" d="M176 172q-6-8 0-16M296 176q6-8 0-16" fill="none" stroke="#0035AD" strokeWidth="3" strokeLinecap="round" />
      </g>

      {/* Child 3: low vision, white cane */}
      <g>
        <rect x="318" y="302" width="18" height="60" rx="9" fill="#1c2a55" />
        <rect x="344" y="302" width="18" height="60" rx="9" fill="#1c2a55" />
        <rect x="306" y="208" width="68" height="102" rx="26" fill="#2E9E5B" stroke={ink} strokeWidth="3" />
        <path d="M372 240l20 34" stroke={ink} strokeWidth="14" strokeLinecap="round" />
        <path d="M372 240l20 34" stroke="#2E9E5B" strokeWidth="8" strokeLinecap="round" />
        <path d="M394 276l26 92" stroke={ink} strokeWidth="9" strokeLinecap="round" />
        <path d="M394 276l26 92" stroke="#ffffff" strokeWidth="5" strokeLinecap="round" />
        <path d="M416 354l4 14" stroke="#D7263D" strokeWidth="5" strokeLinecap="round" />
        <circle cx="393" cy="274" r="9" fill="#C68A5E" stroke={ink} strokeWidth="2.5" />
        <circle cx="340" cy="174" r="29" fill="#C68A5E" stroke={ink} strokeWidth="3" />
        <path d="M311 170c-2-30 56-38 60-4-14-12-40-12-60 4z" fill="#1A1A1A" />
        <rect x="320" y="168" width="18" height="12" rx="5" fill="#1c2a55" />
        <rect x="343" y="168" width="18" height="12" rx="5" fill="#1c2a55" />
        <path d="M338 173h5" stroke="#1c2a55" strokeWidth="3" />
        <path d="M331 189q9 7 18 0" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
      </g>

      {/* Child 4: picture-board tablet */}
      <g>
        <ellipse cx="458" cy="356" rx="46" ry="16" fill="var(--p-peach)" stroke={ink} strokeWidth="3" />
        <path d="M424 350q34-30 68 0" fill="#7B4FC9" stroke={ink} strokeWidth="3" />
        <rect x="430" y="262" width="56" height="84" rx="22" fill="#7B4FC9" stroke={ink} strokeWidth="3" />
        <circle cx="458" cy="236" r="26" fill="#F1C9A5" stroke={ink} strokeWidth="3" />
        <path d="M432 232c0-28 52-30 52 0-6-10-14-14-26-14s-20 4-26 14z" fill="#B5651D" />
        <circle cx="450" cy="240" r="2.4" fill={ink} /><circle cx="466" cy="240" r="2.4" fill={ink} />
        <path d="M451 249q7 5 14 0" fill="none" stroke={ink} strokeWidth="2.5" strokeLinecap="round" />
        <rect x="408" y="282" width="52" height="40" rx="7" fill="#ffffff" stroke={ink} strokeWidth="3" transform="rotate(-8 434 302)" />
        <g transform="rotate(-8 434 302)">
          <rect x="414" y="288" width="12" height="12" rx="3" fill="#F4E11B" />
          <rect x="429" y="288" width="12" height="12" rx="3" fill="#5BA4F5" />
          <rect x="444" y="288" width="12" height="12" rx="3" fill="#2E9E5B" />
          <rect x="414" y="304" width="12" height="12" rx="3" fill="#F28C28" />
          <rect x="429" y="304" width="12" height="12" rx="3" fill="#D7263D" />
          <rect x="444" y="304" width="12" height="12" rx="3" fill="#7B4FC9" />
        </g>
        <circle cx="430" cy="320" r="8" fill="#F1C9A5" stroke={ink} strokeWidth="2.5" />
      </g>

      {/* speech bubble from tablet */}
      <g className="rk-decor">
        <path d="M418 160h76a12 12 0 0 1 12 12v30a12 12 0 0 1-12 12h-46l-14 14v-14h-16a12 12 0 0 1-12-12v-30a12 12 0 0 1 12-12z" fill="#fff" stroke={ink} strokeWidth="3" />
        <text x="456" y="194" textAnchor="middle" fontFamily="Lexend, sans-serif" fontWeight="600" fontSize="15" fill={ink}>Halo!</text>
      </g>
    </svg>
  );
}
