import { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { Stepper } from '../../components/Stepper';
import { Celebration } from '../../components/Feedback';
import { SpeakButton, Symbol, Button } from '../../components/ui';
import { LETTERS, LETTER_SETS } from '../../data/lessons';
import type { Difficulty } from '../../data/types';
import { useProgress } from '../../context/ProgressContext';
import { useSettings } from '../../context/SettingsContext';

export default function LettersModule({ level }: { level: Difficulty }) {
  const letters = useMemo(() => LETTERS.filter((l) => (LETTER_SETS[level] as readonly string[]).includes(l.letter)), [level]);
  const [index, setIndex] = useState(0);
  const [finished, setFinished] = useState(false);
  const { complete } = useProgress();
  const { cue, say } = useSettings();
  const item = letters[index];
  const phrase = `${item.letter}. ${item.letter} untuk ${item.word}.`;

  if (finished) {
    return (
      <Celebration
        title="Hebat, kamu sudah selesai!"
        message={`Kamu sudah mengenal ${letters.length} huruf. Mau mengulang atau mencoba tingkat lain?`}
        onAgain={() => { setIndex(0); setFinished(false); }}
      />
    );
  }

  return (
    <div className="flex flex-col gap-8">
      {/* Letter picker: jump to any letter */}
      <nav aria-label="Pilih huruf">
        <ul className="flex flex-wrap justify-center gap-2">
          {letters.map((l, i) => (
            <li key={l.letter}>
              <button
                type="button"
                onClick={() => { setIndex(i); cue('tap'); }}
                aria-current={i === index ? 'true' : undefined}
                aria-label={`Huruf ${l.letter}`}
                className={`rk-outline h-12 w-12 rounded-2xl font-display text-xl font-bold ${
                  i === index ? 'bg-primary text-on-primary' : 'border-2 border-line bg-surface text-ink hover:border-primary'
                }`}
              >
                {l.letter}
              </button>
            </li>
          ))}
        </ul>
      </nav>

      <article className="rk-card rk-pop flex flex-col items-center gap-6 rounded-blob bg-surface p-8 text-center shadow-lift" key={item.letter} aria-labelledby="letter-heading">
        <h2 id="letter-heading" className="sr-only">Huruf {item.letter}</h2>
        <div className="flex items-end gap-6" aria-hidden="true">
          <span className="font-display text-[7rem] font-bold leading-none text-primary sm:text-[9rem]">{item.letter}</span>
          <span className="font-display text-[4.5rem] font-semibold leading-none text-muted sm:text-[6rem]">{item.letter.toLowerCase()}</span>
        </div>
        <div className="flex items-center gap-4 rounded-3xl bg-sky px-6 py-4">
          <Symbol symbol={item.symbol} className="text-6xl" />
          <p className="font-display text-3xl font-semibold">
            <span className="rounded-lg bg-accent px-1.5 text-on-accent">{item.word[0]}</span>
            {item.word.slice(1)}
          </p>
        </div>
        <p className="text-lg text-muted">
          <span className="font-semibold text-ink">{item.letter}</span> untuk <span className="font-semibold text-ink">{item.word}</span>
        </p>
        <div className="flex flex-wrap items-center justify-center gap-3">
          <SpeakButton text={phrase} label={`Dengarkan huruf ${item.letter}`} size="lg" />
          <Button variant="soft" onClick={() => say(phrase)}>
            <RotateCcw className="h-5 w-5" aria-hidden="true" /> Ulangi
          </Button>
        </div>
      </article>

      <Stepper
        index={index}
        count={letters.length}
        onChange={(i) => { setIndex(i); cue('tap'); }}
        onFinish={() => { complete('belajar:huruf'); cue('success'); setFinished(true); }}
      />
    </div>
  );
}
