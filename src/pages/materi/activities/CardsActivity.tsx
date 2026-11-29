import { useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Grid3x3 } from 'lucide-react';
import { Button, SpeakButton } from '../../../components/ui';
import type { Pic } from '../../../data/materi/types';
import { useSettings } from '../../../context/SettingsContext';

const isText = (s: string) => /^[0-9A-Za-z]+$/.test(s);

/** Flashcards one at a time, with an "all cards" overview for repetition. */
export function CardsActivity({ items, onComplete }: { items: Pic[]; onComplete: () => void }) {
  const [i, setI] = useState(0);
  const [grid, setGrid] = useState(false);
  const [seen, setSeen] = useState<Set<number>>(new Set([0]));
  const { cue } = useSettings();
  const go = (n: number) => { setI(n); setSeen((s) => new Set(s).add(n)); cue('tap'); if (seen.size + 1 >= items.length) onComplete(); };
  const it = items[i];

  return (
    <div className="flex flex-col gap-5">
      <Button variant="soft" className="self-end" onClick={() => setGrid((g) => !g)} aria-pressed={grid}>
        <Grid3x3 className="h-5 w-5" aria-hidden="true" /> {grid ? 'Satu per satu' : 'Lihat semua kartu'}
      </Button>
      {grid ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          {items.map((c, n) => (
            <li key={n} className="flex flex-col items-center gap-2 rounded-3xl bg-bg p-4 text-center">
              <span className={isText(c.symbol) ? 'font-display text-5xl font-bold text-primary' : 'text-5xl'} aria-hidden="true">{c.symbol}</span>
              <span className="font-display text-xl font-semibold">{c.label}</span>
              {c.caption && <span className="text-sm text-muted">{c.caption}</span>}
              <SpeakButton text={[c.label, c.caption?.includes('●') ? '' : c.caption].filter(Boolean).join('. ')} />
            </li>
          ))}
        </ul>
      ) : (
        <>
          <article key={i} className="rk-pop flex flex-col items-center gap-3 rounded-blob bg-bg p-8 text-center" aria-live="polite">
            <span className={isText(it.symbol) ? 'font-display text-8xl font-bold text-primary' : 'text-8xl'} aria-hidden="true">{it.symbol}</span>
            <h3 className="font-display text-4xl font-bold">{it.label}</h3>
            {it.caption && <p className="text-xl text-muted" aria-hidden={it.caption.includes('●')}>{it.caption}</p>}
            <SpeakButton text={[it.label, it.caption?.includes('●') ? '' : it.caption].filter(Boolean).join('. ')} size="lg" />
          </article>
          <p className="text-center font-semibold text-muted">Kartu {i + 1} dari {items.length}</p>
          <div className="flex flex-wrap justify-center gap-3">
            <Button variant="soft" onClick={() => go(i - 1)} disabled={i === 0}><ArrowLeft className="h-5 w-5" aria-hidden="true" /> Sebelumnya</Button>
            {i < items.length - 1 ? (
              <Button onClick={() => go(i + 1)}>Berikutnya <ArrowRight className="h-5 w-5" aria-hidden="true" /></Button>
            ) : (
              <Button variant="accent" onClick={() => { onComplete(); cue('success'); go(0); }}><Check className="h-5 w-5" aria-hidden="true" /> Selesai, ulangi dari awal</Button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
