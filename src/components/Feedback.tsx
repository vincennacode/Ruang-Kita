import { useEffect, useRef } from 'react';
import { CheckCircle2, Lightbulb, RotateCcw } from 'lucide-react';
import { Button } from './ui';

/**
 * Feedback stays on screen until the child moves on. Never disappears on a timer.
 * Uses icon + text + colour so colour is never the only signal.
 */
export function Feedback({ kind, title, message }: { kind: 'good' | 'hint'; title: string; message?: string }) {
  const Icon = kind === 'good' ? CheckCircle2 : Lightbulb;
  return (
    <div
      role="status"
      className={`rk-pop rk-card flex items-start gap-3 rounded-2xl p-4 ${kind === 'good' ? 'bg-good-bg text-good' : 'bg-hint-bg text-hint'}`}
    >
      <Icon className="mt-0.5 h-7 w-7 shrink-0" aria-hidden="true" />
      <div>
        <p className="font-display text-xl font-semibold">{title}</p>
        {message && <p className="text-ink">{message}</p>}
      </div>
    </div>
  );
}

/** Shown when an activity is finished. Moves focus here so screen readers announce it. */
export function Celebration({ title, message, onAgain, nextLabel, onNext }: {
  title: string; message: string; onAgain: () => void; nextLabel?: string; onNext?: () => void;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => ref.current?.focus(), []);
  return (
    <div ref={ref} tabIndex={-1} role="status" className="rk-pop rk-card flex flex-col items-center gap-4 rounded-blob bg-good-bg p-8 text-center outline-none">
      <svg viewBox="0 0 80 80" className="rk-decor h-24 w-24" aria-hidden="true">
        <circle cx="40" cy="40" r="34" fill="var(--accent)" />
        <path d="M24 42l11 11 22-24" fill="none" stroke="var(--on-accent)" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
      <h2 className="text-3xl font-bold text-good">{title}</h2>
      <p className="max-w-md text-lg text-ink">{message}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button variant="soft" onClick={onAgain}><RotateCcw className="h-5 w-5" aria-hidden="true" />Main lagi</Button>
        {onNext && nextLabel && <Button onClick={onNext}>{nextLabel}</Button>}
      </div>
    </div>
  );
}
