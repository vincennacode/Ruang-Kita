import type { LessonItem } from '../data/types';

/** Simple shapes drawn in SVG, with a visible outline so they read in every theme. */
export function Shape({ shape, className = 'h-32 w-32' }: { shape: NonNullable<LessonItem['shape']>; className?: string }) {
  const common = { fill: 'var(--primary)', stroke: 'var(--ink)', strokeWidth: 3, strokeLinejoin: 'round' as const };
  return (
    <svg viewBox="0 0 100 100" className={className} aria-hidden="true">
      {shape === 'lingkaran' && <circle cx="50" cy="50" r="40" {...common} />}
      {shape === 'persegi' && <rect x="12" y="12" width="76" height="76" rx="6" {...common} />}
      {shape === 'persegi-panjang' && <rect x="6" y="24" width="88" height="52" rx="6" {...common} />}
      {shape === 'segitiga' && <path d="M50 10 92 88H8z" {...common} />}
      {shape === 'bintang' && <path d="M50 6l12.4 27.6 30 3.2-22.5 20.3 6.4 29.6L50 71.4 23.7 86.7l6.4-29.6L7.6 36.8l30-3.2z" {...common} />}
      {shape === 'hati' && <path d="M50 88S8 62 8 34c0-14 11-24 23-24 9 0 16 5 19 12 3-7 10-12 19-12 12 0 23 10 23 24 0 28-42 54-42 54z" {...common} />}
    </svg>
  );
}
