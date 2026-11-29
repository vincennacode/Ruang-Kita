import { useMemo, useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { Button, SpeakButton } from '../../components/ui';
import { Feedback } from '../../components/Feedback';
import type { PracticeQuestion } from '../../data/materi/types';
import { shuffle } from '../../lib/random';
import { useSettings } from '../../context/SettingsContext';

/** Multiple-choice practice with gentle hints, no score and no timer. */
export function PracticeQuiz({ questions, onDone }: { questions: PracticeQuestion[]; onDone: () => void }) {
  const { cue, say } = useSettings();
  const [i, setI] = useState(0);
  const [tried, setTried] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [done, setDone] = useState(false);
  const q = questions[i];
  const options = useMemo(() => shuffle(q.options), [q]);

  if (done) {
    return (
      <div className="flex flex-col items-start gap-4">
        <Feedback kind="good" title="Latihan selesai. Kerja bagus!" message="Kamu boleh mengulang latihan kapan saja." />
        <Button variant="soft" onClick={() => { setI(0); setTried([]); setSolved(false); setDone(false); }}>
          <RotateCcw className="h-5 w-5" aria-hidden="true" /> Ulangi latihan
        </Button>
      </div>
    );
  }

  const pick = (o: string) => {
    if (solved) return;
    if (o === q.answer) { setSolved(true); cue('success'); say(`Benar. ${q.answer}.`); }
    else { setTried((t) => [...t, o]); cue('retry'); }
  };

  const next = () => {
    if (i + 1 >= questions.length) { setDone(true); onDone(); return; }
    setI(i + 1); setTried([]); setSolved(false);
  };

  return (
    <div className="flex flex-col gap-4">
      <p className="text-sm font-semibold text-muted">Soal {i + 1} dari {questions.length}</p>
      <div className="flex items-start gap-3">
        <SpeakButton text={q.prompt} label="Dengarkan soal" />
        <div>
          <p className="font-display text-2xl font-semibold">{q.prompt}</p>
          {q.symbol && <p className="mt-2 text-4xl" aria-hidden="true">{q.symbol}</p>}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-3" role="group" aria-label="Pilihan jawaban">
        {options.map((o) => {
          const right = solved && o === q.answer, wrong = tried.includes(o);
          return (
            <button key={o} type="button" onClick={() => pick(o)}
              aria-label={o + (right ? ', benar' : wrong ? ', coba yang lain' : '')}
              className={`rk-outline min-h-[64px] rounded-2xl border-[3px] px-4 py-3 text-lg font-semibold ${right ? 'border-good bg-good-bg text-good' : wrong ? 'border-dashed border-hint bg-hint-bg text-hint' : 'border-line bg-surface hover:border-primary'}`}>
              {o}{right && ' ✓'}
            </button>
          );
        })}
      </div>
      {tried.length > 0 && !solved && <Feedback kind="hint" title="Hampir, coba lagi" message={q.hint ?? 'Baca soalnya pelan-pelan, lalu pilih yang lain.'} />}
      {solved && (
        <div className="flex flex-col items-start gap-3">
          <Feedback kind="good" title="Benar!" message={q.answer} />
          <Button onClick={next}>{i + 1 >= questions.length ? 'Selesai' : 'Soal berikutnya'} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Button>
        </div>
      )}
    </div>
  );
}
