import { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Button, Symbol } from '../../../components/ui';
import { Feedback } from '../../../components/Feedback';
import type { Pic } from '../../../data/materi/types';
import { useSettings } from '../../../context/SettingsContext';

/** Sorting without dragging: the current item is shown, the child taps the group it belongs to. */
export function SortActivity({ prompt, bins, items, onComplete }: {
  prompt: string; bins: { id: string; label: string; symbol: string }[]; items: (Pic & { bin: string })[]; onComplete: () => void;
}) {
  const [i, setI] = useState(0);
  const [placed, setPlaced] = useState<Record<string, string[]>>({});
  const [hint, setHint] = useState('');
  const { cue, say } = useSettings();
  const item = items[i];
  const done = i >= items.length;

  const choose = (binId: string) => {
    if (done) return;
    if (binId === item.bin) {
      setPlaced((p) => ({ ...p, [binId]: [...(p[binId] ?? []), item.symbol + ' ' + item.label] }));
      setHint(''); say(`${item.label}. ${bins.find((b) => b.id === binId)?.label}.`);
      if (i + 1 >= items.length) { cue('success'); onComplete(); } else cue('tap');
      setI(i + 1);
    } else { setHint(`Coba pikirkan lagi: ${item.label} biasanya ada atau dipakai di mana?`); cue('retry'); }
  };

  return (
    <div className="flex flex-col gap-5">
      {!done ? (
        <div className="flex flex-col items-center gap-2 rounded-blob bg-bg p-6 text-center" aria-live="polite">
          <p className="font-semibold text-muted">{prompt} ({i + 1} dari {items.length})</p>
          <Symbol symbol={item.symbol} className="text-7xl" />
          <p className="font-display text-3xl font-bold">{item.label}</p>
        </div>
      ) : (
        <Feedback kind="good" title="Semua sudah dikelompokkan!" message="Hebat. Kamu bisa mengulang kapan saja." />
      )}
      <div className={`grid gap-3 ${bins.length === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-3'}`}>
        {bins.map((b) => (
          <div key={b.id} className="flex flex-col gap-2">
            <button type="button" onClick={() => choose(b.id)} disabled={done}
              className="rk-outline flex min-h-[96px] flex-col items-center justify-center gap-1 rounded-3xl border-[3px] border-primary bg-surface p-3 font-display text-xl font-semibold hover:bg-sky disabled:opacity-60">
              <Symbol symbol={b.symbol} className="text-4xl" />{b.label}
            </button>
            <ul className="flex min-h-[44px] flex-wrap gap-1.5 rounded-2xl bg-bg p-2" aria-label={`Isi kelompok ${b.label}`}>
              {(placed[b.id] ?? []).map((x) => <li key={x} className="rounded-full bg-surface px-3 py-1 text-sm font-semibold">{x}</li>)}
            </ul>
          </div>
        ))}
      </div>
      {hint && <Feedback kind="hint" title="Hampir" message={hint} />}
      <Button variant="soft" className="self-start" onClick={() => { setI(0); setPlaced({}); setHint(''); }}><RotateCcw className="h-5 w-5" aria-hidden="true" /> Ulangi</Button>
    </div>
  );
}
