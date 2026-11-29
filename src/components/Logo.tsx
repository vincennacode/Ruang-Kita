/** Ruang Kita mark: a house whose floor is an open book, with a small spark. */
export function LogoMark({ className = 'h-10 w-10' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true" focusable="false">
      <path d="M8 30 32 10l24 20" fill="none" stroke="var(--primary)" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="13" y="12" width="6" height="11" rx="2" fill="var(--primary)" />
      <path d="M20 47V30M44 47V30" stroke="var(--primary)" strokeWidth="5" strokeLinecap="round" />
      <path d="M26 46V28l6 3v16zM38 46V28l-6 3v16z" fill="var(--primary)" opacity="0.75" />
      <path d="M6 46c9-4 18-3 26 4 8-7 17-8 26-4v6c-9-3-18-2-26 4-8-6-17-7-26-4z" fill="#5BA4F5" />
      <path d="M8 44c8-3 16-2 24 3 8-5 16-6 24-3" fill="none" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
      <path d="M54 6l-2 6M60 12l-5 3M61 20l-6-1" stroke="var(--accent)" strokeWidth="3" strokeLinecap="round" />
    </svg>
  );
}

export function Logo({ compact = false }: { compact?: boolean }) {
  return (
    <span className="inline-flex items-center gap-2.5">
      <LogoMark className={compact ? 'h-9 w-9' : 'h-11 w-11'} />
      <span className="flex flex-col leading-none">
        <span className="font-display text-[0.8rem] font-bold tracking-[0.18em] text-ink">RUANG</span>
        <span className="font-display text-2xl font-bold text-primary">KITA</span>
      </span>
    </span>
  );
}
