import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { Volume2 } from 'lucide-react';
import type { Tint } from '../data/types';
import { useSettings } from '../context/SettingsContext';
import { href } from '../router';

export const tintBg: Record<Tint, string> = {
  sky: 'bg-sky', mint: 'bg-mint', sun: 'bg-sun', lilac: 'bg-lilac', peach: 'bg-peach',
};

type Variant = 'primary' | 'accent' | 'soft' | 'ghost';
const variants: Record<Variant, string> = {
  primary: 'bg-primary text-on-primary hover:bg-primary-strong shadow-soft',
  accent: 'bg-accent text-on-accent hover:brightness-95 shadow-soft',
  soft: 'bg-surface text-ink border-2 border-line hover:border-primary',
  ghost: 'text-primary hover:bg-sky',
};
const base =
  'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-6 py-3 font-semibold transition-[transform,background-color,border-color] duration-150 active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed';

export function Button({ variant = 'primary', className = '', ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return <button type="button" className={`${base} ${variants[variant]} ${className}`} {...rest} />;
}

export function LinkButton({ to, variant = 'primary', className = '', children }: { to: string; variant?: Variant; className?: string; children: ReactNode }) {
  return (
    <a href={href(to)} className={`${base} ${variants[variant]} ${className} no-underline`}>
      {children}
    </a>
  );
}

/** Reads text aloud. Hidden when the user turned voice off. */
export function SpeakButton({ text, label, className = '', size = 'md' }: { text: string; label?: string; className?: string; size?: 'md' | 'lg' }) {
  const { say, settings } = useSettings();
  if (!settings.voice) return null;
  const dim = size === 'lg' ? 'h-14 w-14' : 'h-12 w-12';
  return (
    <button
      type="button"
      onClick={(e) => { e.stopPropagation(); say(text); }}
      className={`rk-outline inline-flex ${dim} shrink-0 items-center justify-center rounded-full bg-surface text-primary shadow-soft hover:bg-sky ${className}`}
      aria-label={label ?? `Dengarkan: ${text}`}
      title="Dengarkan"
    >
      <Volume2 className={size === 'lg' ? 'h-7 w-7' : 'h-6 w-6'} aria-hidden="true" />
    </button>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <p className="text-sm font-semibold uppercase tracking-[0.14em] text-primary">{children}</p>;
}

/** Large pictogram tile. Emoji are decorative; meaning is always in text next to them. */
export function Symbol({ symbol, className = 'text-5xl' }: { symbol: string; className?: string }) {
  return <span aria-hidden="true" className={`select-none leading-none ${className}`}>{symbol}</span>;
}
