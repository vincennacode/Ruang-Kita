import { useEffect, useRef, useState } from 'react';
import { ChevronRight, ListChecks, RotateCcw } from 'lucide-react';
import { Button, SpeakButton } from '../../components/ui';
import type { Explanation } from '../../lib/math';
import { MathVisual } from './MathVisual';

/** Big result card. */
export function ResultCard({ ex }: { ex: Explanation }) {
  return (
    <div className={`rk-card flex flex-col items-center gap-2 rounded-blob p-6 text-center ${ex.ok ? 'bg-good-bg' : 'bg-hint-bg'}`} role="status">
      <p className="font-display text-2xl font-semibold text-muted">{ex.expression} =</p>
      <p className={`break-all font-display text-6xl font-bold ${ex.ok ? 'text-good' : 'text-hint text-3xl'}`}>{ex.resultText}</p>
      {ex.note && <p className="text-lg text-ink">{ex.note}</p>}
      {!ex.ok && <p className="max-w-md text-ink">{ex.summary}</p>}
    </div>
  );
}

/**
 * Step-by-step explanation. Steps appear one at a time when the child presses
 * "Langkah berikutnya", or all at once. Nothing advances on a timer.
 */
export function StepByStep({ ex, revealAll = false }: { ex: Explanation; revealAll?: boolean }) {
  const [shown, setShown] = useState(revealAll ? ex.steps.length : 1);
  const listRef = useRef<HTMLOListElement>(null);
  useEffect(() => setShown(revealAll ? ex.steps.length : 1), [ex, revealAll]);
  const all = shown >= ex.steps.length;
  const spoken = [ex.summary, ...ex.steps.slice(0, shown).map((s) => s.text + (s.math ? ' ' + s.math.replace(/×/g, 'kali').replace(/÷/g, 'bagi').replace(/−/g, 'kurang') : ''))].join('. ');

  return (
    <section className="flex flex-col gap-5" aria-label="Penjelasan langkah demi langkah">
      <div className="flex items-start gap-3 rounded-2xl bg-sky p-4">
        <SpeakButton text={spoken} label="Bacakan penjelasan" />
        <div>
          <p className="font-semibold">{ex.summary}</p>
          {ex.quick && <p className="mt-1 break-words font-display text-2xl font-bold text-primary">{ex.quick}</p>}
        </div>
      </div>
      {ex.visual && <MathVisual visual={ex.visual} />}
      <ol ref={listRef} className="flex flex-col gap-2" aria-live="polite">
        {ex.steps.slice(0, shown).map((s, i) => (
          <li key={i} className="rk-pop flex gap-3 rounded-2xl border-2 border-line bg-surface p-3">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary font-display font-bold text-on-primary" aria-hidden="true">{i + 1}</span>
            <div className="min-w-0">
              <p><span className="sr-only">Langkah {i + 1}: </span>{s.text}</p>
              {s.math && <p className="break-words font-display text-xl font-semibold text-primary">{s.math}</p>}
            </div>
          </li>
        ))}
      </ol>
      <div className="flex flex-wrap gap-3">
        {!all && (
          <Button onClick={() => setShown((n) => n + 1)}>
            Langkah berikutnya <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        )}
        {!all && (
          <Button variant="soft" onClick={() => setShown(ex.steps.length)}>
            <ListChecks className="h-5 w-5" aria-hidden="true" /> Tampilkan semua
          </Button>
        )}
        <Button variant="soft" onClick={() => setShown(1)} disabled={shown === 1}>
          <RotateCcw className="h-5 w-5" aria-hidden="true" /> Ulangi dari awal
        </Button>
      </div>
    </section>
  );
}
