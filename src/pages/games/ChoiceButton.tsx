import type { ReactNode } from 'react';
import { Check } from 'lucide-react';

/**
 * Large answer button. A wrong pick is marked "coba yang lain" with text and a dashed border,
 * never red alone, and the button stays usable.
 */
export function ChoiceButton({ state, onClick, label, children }: {
  state: 'idle' | 'tried' | 'correct' | 'locked'; onClick: () => void; label: string; children: ReactNode;
}) {
  const styles = {
    idle: 'border-line bg-surface hover:-translate-y-0.5 hover:border-primary',
    tried: 'border-dashed border-hint bg-hint-bg opacity-80',
    correct: 'border-good bg-good-bg ring-4 ring-[var(--good)]',
    locked: 'border-line bg-surface opacity-60',
  }[state];
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label + (state === 'correct' ? ', benar' : state === 'tried' ? ', coba yang lain' : '')}
      aria-disabled={state === 'locked' || undefined}
      className={`rk-outline relative flex min-h-[112px] w-full flex-col items-center justify-center gap-2 rounded-3xl border-[3px] p-4 font-display text-2xl font-semibold text-ink transition-transform ${styles}`}
    >
      {children}
      {state === 'correct' && (
        <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full bg-good text-surface" aria-hidden="true">
          <Check className="h-5 w-5" />
        </span>
      )}
      {state === 'tried' && <span className="text-sm font-body font-semibold text-hint" aria-hidden="true">coba yang lain</span>}
    </button>
  );
}

export const gridCols = (n: number) => (n <= 2 ? 'grid-cols-2' : n === 3 ? 'grid-cols-1 sm:grid-cols-3' : 'grid-cols-2');
