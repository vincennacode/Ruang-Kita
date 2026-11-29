import { useMemo, useState } from 'react';
import { RotateCcw, Shuffle } from 'lucide-react';
import { Button, Symbol } from '../../../components/ui';
import { Feedback } from '../../../components/Feedback';
import type { Pic } from '../../../data/materi/types';
import { shuffle } from '../../../lib/random';
import { useSettings } from '../../../context/SettingsContext';

/** Learn the steps first (see all), then put them in order by tapping. */
export function SequenceActivity({ title, steps, onComplete }: { title: string; steps: Pic[]; onComplete: () => void }) {
  const [phase, setPhase] = useState<'lihat' | 'susun'>('lihat');
  const [round, setRound] = useState(0);
  // `round` is a dependency so "Ulangi susun" reshuffles the pool
  const pool = useMemo(() => shuffle(steps), [steps, round]);
  const [placed, setPlaced] = useState<string[]>([]);
  const [hint, setHint] = useState('');
  const { cue, say } = useSettings();
  const done = placed.length === steps.length;

  const tap = (label: string) => {
    if (label === steps[placed.length].label) {
      const n = [...placed, label]; setPlaced(n); setHint(''); say(label);
      if (n.length === steps.length) { cue('success'); onComplete(); } else cue('tap');
    } else { setHint(`Belum. Langkah ke-${placed.length + 1} adalah yang dilakukan ${placed.length ? `setelah "${placed[placed.length - 1]}"` : 'paling awal'}.`); cue('retry'); }
  };

  if (phase === 'lihat') {
    return (
      <div className="flex flex-col gap-5">
        <p className="text-lg">Lihat dulu urutan <span className="font-semibold">{title.toLowerCase()}</span>:</p>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {steps.map((s, i) => (
            <li key={s.label} className="flex flex-col items-center gap-1 rounded-3xl bg-bg p-4 text-center">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-primary font-bold text-on-primary" aria-hidden="true">{i + 1}</span>
              <Symbol symbol={s.symbol} className="text-5xl" />
              <span className="font-semibold"><span className="sr-only">Langkah {i + 1}: </span>{s.label}</span>
            </li>
          ))}
        </ol>
        <Button variant="accent" className="self-start text-lg" onClick={() => setPhase('susun')}>Sekarang coba susun sendiri</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label="Urutan kamu">
        {steps.map((_, i) => {
          const s = steps.find((x) => x.label === placed[i]);
          return (
            <li key={i} className={`flex min-h-[120px] flex-col items-center justify-center gap-1 rounded-3xl border-[3px] p-3 text-center ${s ? 'border-good bg-good-bg' : 'border-dashed border-line'}`}>
              <span className="text-sm font-bold text-muted">Langkah {i + 1}</span>
              {s ? <><Symbol symbol={s.symbol} className="text-4xl" /><span className="font-semibold">{s.label}</span></> : <span className="text-muted">kosong</span>}
            </li>
          );
        })}
      </ol>
      {!done && (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6" aria-label={`Pilih langkah ${placed.length + 1}`}>
          {pool.filter((s) => !placed.includes(s.label)).map((s) => (
            <li key={s.label}>
              <button type="button" onClick={() => tap(s.label)} className="rk-outline flex min-h-[120px] w-full flex-col items-center justify-center gap-1 rounded-3xl border-[3px] border-line bg-surface p-3 font-semibold hover:border-primary">
                <Symbol symbol={s.symbol} className="text-4xl" />{s.label}
              </button>
            </li>
          ))}
        </ul>
      )}
      {hint && <Feedback kind="hint" title="Tidak apa-apa" message={hint} />}
      {done && <Feedback kind="good" title="Urutannya benar!" message={placed.join(', lalu ') + '.'} />}
      <div className="flex flex-wrap gap-3">
        <Button variant="soft" onClick={() => { setPlaced([]); setHint(''); setRound((r) => r + 1); }}><Shuffle className="h-5 w-5" aria-hidden="true" /> Ulangi susun</Button>
        <Button variant="soft" onClick={() => { setPhase('lihat'); setPlaced([]); setHint(''); }}><RotateCcw className="h-5 w-5" aria-hidden="true" /> Lihat contoh lagi</Button>
      </div>
    </div>
  );
}
