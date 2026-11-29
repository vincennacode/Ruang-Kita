import { useMemo, useState } from 'react';
import { IceShell, IceDone } from './IceShell';
import { DifficultyPicker } from '../../components/DifficultyPicker';
import { MEMORY_SYMBOLS } from '../../data/icebreaking';
import type { Difficulty } from '../../data/types';
import { shuffle } from '../../lib/random';
import { useIceSettings } from '../../context/IceSettingsContext';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';

const PAIRS: Record<Difficulty, number> = { mudah: 3, sedang: 6, menantang: 8 };

/**
 * Memory pairs. Two non-matching cards stay face up until the next tap (no auto-hide timer),
 * so children have as long as they need to look.
 */
export default function MemoryGame() {
  const ice = useIceSettings();
  const [level, setLevel] = useState<Difficulty>(ice.level);
  const [seed, setSeed] = useState(0);
  const restart = () => setSeed((s) => s + 1);
  return (
    <IceShell id="memori" instruction="Buka dua kartu. Kalau gambarnya sama, kartu tetap terbuka." onRestart={restart}>
      <div className="flex flex-col gap-1">
        <DifficultyPicker value={level} onChange={(d) => { setLevel(d); restart(); }} name="mem-level" />
        <p className="text-sm text-muted">Mudah: 6 kartu. Sedang: 12 kartu. Menantang (lanjutan): 16 kartu.</p>
      </div>
      <Board key={`${level}-${seed}`} pairs={PAIRS[level]} onAgain={restart} />
    </IceShell>
  );
}

function Board({ pairs, onAgain }: { pairs: number; onAgain: () => void }) {
  const { cue, say } = useSettings();
  const { complete } = useProgress();
  const cards = useMemo(() => shuffle(MEMORY_SYMBOLS.slice(0, pairs).flatMap((s, i) => [{ key: `${i}a`, pair: i, ...s }, { key: `${i}b`, pair: i, ...s }])), [pairs]);
  const [open, setOpen] = useState<number[]>([]);
  const [matched, setMatched] = useState<number[]>([]);
  const [msg, setMsg] = useState('');
  const done = matched.length === pairs;

  const flip = (idx: number) => {
    const c = cards[idx];
    if (matched.includes(c.pair) || open.includes(idx)) return;
    let now = open.length >= 2 ? [idx] : [...open, idx];
    if (now.length === 2) {
      const [a, b] = now.map((n) => cards[n]);
      if (a.pair === b.pair) {
        const m = [...matched, a.pair]; setMatched(m); now = []; cue('success'); say(`Sama! ${a.label}.`);
        setMsg(`Pasangan ${a.label} ditemukan. ${m.length} dari ${pairs} pasangan.`);
        if (m.length === pairs) complete('ice:memori');
      } else { cue('tap'); setMsg(`${a.label} dan ${b.label}, belum sama. Ingat posisinya, lalu buka kartu lain.`); }
    } else { cue('tap'); setMsg(`Kartu terbuka: ${c.label}.`); }
    setOpen(now);
  };

  if (done) return <IceDone title="Semua pasangan ditemukan!" message="Ingatanmu bagus sekali." onAgain={onAgain} />;
  const cols = pairs <= 3 ? 'grid-cols-3' : 'grid-cols-3 sm:grid-cols-4';

  return (
    <section aria-label="Papan kartu memori" className="flex flex-col gap-4">
      <p className="font-semibold text-muted">Pasangan ditemukan: {matched.length} dari {pairs}</p>
      <ul className={`grid ${cols} gap-3`}>
        {cards.map((c, idx) => {
          const isMatched = matched.includes(c.pair), isOpen = open.includes(idx) || isMatched;
          return (
            <li key={c.key}>
              <button type="button" onClick={() => flip(idx)} aria-label={isOpen ? `${c.label}${isMatched ? ', sudah berpasangan' : ''}` : `Kartu ${idx + 1}, tertutup`}
                aria-disabled={isMatched || undefined}
                className={`rk-outline flex aspect-square w-full items-center justify-center rounded-3xl border-[3px] text-5xl transition-colors sm:text-6xl ${isMatched ? 'border-good bg-good-bg' : isOpen ? 'border-primary bg-surface' : 'border-primary bg-primary'}`}>
                {isOpen ? <span aria-hidden="true">{c.symbol}</span> : <span aria-hidden="true" className="font-display text-3xl font-bold text-on-primary">?</span>}
              </button>
            </li>
          );
        })}
      </ul>
      <p className="min-h-[1.5rem] font-semibold" aria-live="polite">{msg}</p>
    </section>
  );
}
