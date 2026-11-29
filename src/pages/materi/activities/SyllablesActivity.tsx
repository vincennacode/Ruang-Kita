import { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { Button, SpeakButton, Symbol } from '../../../components/ui';
import { Feedback } from '../../../components/Feedback';
import { shuffle } from '../../../lib/random';
import { useSettings } from '../../../context/SettingsContext';

/** Tap syllable tiles in order to build the word. */
export function SyllablesActivity({ words, onComplete }: { words: { word: string; parts: string[]; symbol: string }[]; onComplete: () => void }) {
  const [wi, setWi] = useState(0);
  const w = words[wi];
  const tiles = useMemo(() => {
    const extra = ['ma', 'ti', 'ru', 'ne', 'go'].filter((x) => !w.parts.includes(x)).slice(0, 1);
    return shuffle([...w.parts.map((p, i) => ({ id: `${i}-${p}`, p })), ...extra.map((p) => ({ id: `x-${p}`, p }))]);
  }, [w]);
  const [built, setBuilt] = useState<string[]>([]);
  const [hint, setHint] = useState(false);
  const { cue, say } = useSettings();
  const done = built.length === w.parts.length;

  const tap = (id: string, p: string) => {
    if (done || built.includes(id)) return;
    if (p === w.parts[built.length]) {
      const next = [...built, id];
      setBuilt(next); setHint(false); say(p);
      if (next.length === w.parts.length) { cue('success'); say(`${w.parts.join(' ')}. ${w.word}`); if (wi === words.length - 1) onComplete(); }
      else cue('tap');
    } else { setHint(true); cue('retry'); }
  };

  const nextWord = () => { setWi((wi + 1) % words.length); setBuilt([]); setHint(false); };

  return (
    <div className="flex flex-col gap-5">
      <p className="font-semibold text-muted">Kata {wi + 1} dari {words.length}</p>
      <div className="flex flex-wrap items-center gap-4 rounded-blob bg-bg p-6">
        <Symbol symbol={w.symbol} className="text-7xl" />
        <div className="flex flex-col gap-2">
          <p className="font-semibold">Susun kata untuk gambar ini:</p>
          <div className="flex flex-wrap gap-2" aria-live="polite">
            {w.parts.map((p, i) => (
              <span key={i} className={`flex h-16 min-w-16 items-center justify-center rounded-2xl border-[3px] px-3 font-display text-3xl font-bold ${built[i] ? 'border-primary bg-sky' : 'border-dashed border-line'}`}>
                {built[i] ? p : <span className="sr-only">kosong</span>}
              </span>
            ))}
          </div>
        </div>
        <SpeakButton text={`${w.parts.join(' ')}. ${w.word}`} label={`Dengarkan kata ${w.word}`} />
      </div>
      <div className="flex flex-wrap gap-3" role="group" aria-label="Kepingan suku kata">
        {tiles.map((t) => (
          <button key={t.id} type="button" onClick={() => tap(t.id, t.p)} disabled={built.includes(t.id)}
            className="rk-outline h-16 min-w-[88px] rounded-2xl border-[3px] border-line bg-surface px-4 font-display text-3xl font-bold hover:border-primary disabled:opacity-30">
            {t.p}
          </button>
        ))}
      </div>
      {hint && <Feedback kind="hint" title="Coba yang lain" message={`Bunyi pertama kata ini adalah "${w.parts[built.length]}"? Ucapkan pelan-pelan: ${w.parts.join(' - ')}.`} />}
      {done && <Feedback kind="good" title={`${w.parts.join(' + ')} = ${w.word}`} message="Hebat, katanya sudah tersusun!" />}
      <div className="flex flex-wrap gap-3">
        <Button variant="soft" onClick={() => { setBuilt([]); setHint(false); }}><RotateCcw className="h-5 w-5" aria-hidden="true" /> Ulangi kata ini</Button>
        <Button onClick={nextWord}>{done ? 'Kata berikutnya' : 'Lewati kata'} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Button>
      </div>
    </div>
  );
}
