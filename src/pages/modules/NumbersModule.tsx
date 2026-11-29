import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Stepper } from '../../components/Stepper';
import { Celebration, Feedback } from '../../components/Feedback';
import { Button, SpeakButton } from '../../components/ui';
import { COUNT_OBJECTS, NUMBER_RANGE, NUMBER_WORDS } from '../../data/lessons';
import type { Difficulty } from '../../data/types';
import { useProgress } from '../../context/ProgressContext';
import { useSettings } from '../../context/SettingsContext';

const OBJECT_NAMES: Record<string, string> = {
  '🍎': 'apel', '⭐': 'bintang', '🐟': 'ikan', '🎈': 'balon', '🌼': 'bunga', '🚗': 'mobil', '🍌': 'pisang', '🐥': 'anak ayam',
};

export default function NumbersModule({ level }: { level: Difficulty }) {
  const max = NUMBER_RANGE[level];
  const numbers = useMemo(() => Array.from({ length: max }, (_, i) => i + 1), [max]);
  const [index, setIndex] = useState(0);
  const [counted, setCounted] = useState<number[]>([]);
  const [finished, setFinished] = useState(false);
  const { complete } = useProgress();
  const { cue, say } = useSettings();

  const n = numbers[index];
  const symbol = COUNT_OBJECTS[index % COUNT_OBJECTS.length];
  const name = OBJECT_NAMES[symbol];
  const allCounted = counted.length === n;

  const go = (i: number) => { setIndex(i); setCounted([]); cue('tap'); };

  const tapObject = (i: number) => {
    if (counted.includes(i)) return;
    const next = [...counted, i];
    setCounted(next);
    say(NUMBER_WORDS[next.length]);
    if (next.length === n) cue('success');
    else cue('tap');
  };

  if (finished) {
    return (
      <Celebration
        title="Kamu pandai berhitung!"
        message={`Kamu sudah berhitung dari 1 sampai ${max}.`}
        onAgain={() => { setIndex(0); setCounted([]); setFinished(false); }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      <article className="rk-card flex flex-col items-center gap-6 rounded-blob bg-surface p-6 text-center shadow-lift sm:p-8" aria-labelledby="num-heading">
        <h2 id="num-heading" className="text-2xl font-semibold">
          Ayo hitung {name}!
        </h2>
        <p className="text-muted">Sentuh setiap {name} satu per satu.</p>
        <ul className="flex flex-wrap justify-center gap-3" aria-label={`${n} ${name}`}>
          {Array.from({ length: n }).map((_, i) => {
            const order = counted.indexOf(i);
            const isCounted = order >= 0;
            return (
              <li key={i}>
                <button
                  type="button"
                  onClick={() => tapObject(i)}
                  aria-pressed={isCounted}
                  aria-label={isCounted ? `${name} ke-${order + 1}, sudah dihitung` : `Hitung ${name} ini`}
                  className={`rk-outline relative flex h-20 w-20 flex-col items-center justify-center rounded-3xl border-2 text-4xl transition-transform sm:h-24 sm:w-24 ${
                    isCounted ? 'border-primary bg-sky' : 'border-line bg-bg hover:-translate-y-0.5 hover:border-primary'
                  }`}
                >
                  <span aria-hidden="true">{symbol}</span>
                  {isCounted && (
                    <span className="absolute -right-2 -top-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary font-display text-base font-bold text-on-primary" aria-hidden="true">
                      {order + 1}
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-4">
          <span className="font-display text-7xl font-bold text-primary" aria-hidden="true">{allCounted ? n : counted.length}</span>
          <span className="text-left text-lg text-muted" aria-hidden="true">
            {allCounted ? NUMBER_WORDS[n] : counted.length ? NUMBER_WORDS[counted.length] : 'mulai dari satu'}
          </span>
        </div>

        {allCounted && (
          <Feedback kind="good" title={`Ada ${n} ${name}!`} message={`Angka ${n} dibaca "${NUMBER_WORDS[n]}".`} />
        )}

        <div className="flex flex-wrap justify-center gap-3">
          <SpeakButton text={`Angka ${n}. ${NUMBER_WORDS[n]}.`} label={`Dengarkan angka ${n}`} size="lg" />
          <Button variant="soft" onClick={() => setCounted([])} disabled={counted.length === 0}>
            <RotateCcw className="h-5 w-5" aria-hidden="true" /> Hitung ulang
          </Button>
        </div>
      </article>

      <Stepper
        index={index}
        count={numbers.length}
        onChange={go}
        onFinish={() => { complete('belajar:angka'); cue('success'); setFinished(true); }}
      />
    </div>
  );
}
