import { useState } from 'react';
import { RotateCcw, SkipForward } from 'lucide-react';
import { Button, SpeakButton, Symbol } from '../../../components/ui';
import { Feedback } from '../../../components/Feedback';
import type { Pic } from '../../../data/materi/types';
import { useSettings } from '../../../context/SettingsContext';

/** Read or hear an instruction, then tap the matching picture. Instructions can be skipped. */
export function InstructionsActivity({ choices, tasks, onComplete }: { choices: (Pic & { id: string })[]; tasks: { text: string; target: string }[]; onComplete: () => void }) {
  const [t, setT] = useState(0);
  const [state, setState] = useState<'idle' | 'retry' | 'ok'>('idle');
  const { cue, say } = useSettings();
  const done = t >= tasks.length;
  const task = tasks[t];

  const pick = (id: string) => {
    if (done || state === 'ok') return;
    if (id === task.target) { setState('ok'); cue('success'); say('Benar!'); }
    else { setState('retry'); cue('retry'); }
  };
  const next = () => { const n = t + 1; setT(n); setState('idle'); if (n >= tasks.length) onComplete(); };

  if (done) {
    return (
      <div className="flex flex-col items-start gap-4">
        <Feedback kind="good" title="Semua instruksi selesai!" message="Kamu mendengarkan dan melakukannya dengan baik." />
        <Button variant="soft" onClick={() => { setT(0); setState('idle'); }}><RotateCcw className="h-5 w-5" aria-hidden="true" /> Ulangi</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex items-center gap-3 rounded-blob bg-bg p-5">
        <SpeakButton text={task.text} label="Dengarkan instruksi" size="lg" />
        <div>
          <p className="text-sm font-semibold text-muted">Instruksi {t + 1} dari {tasks.length}</p>
          <p className="font-display text-2xl font-semibold" aria-live="polite">{task.text}</p>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {choices.map((c) => {
          const right = state === 'ok' && c.id === task.target;
          return (
            <button key={c.id} type="button" onClick={() => pick(c.id)} aria-label={c.label + (right ? ', benar' : '')}
              className={`rk-outline flex min-h-[130px] flex-col items-center justify-center gap-2 rounded-3xl border-[3px] p-3 font-semibold ${right ? 'border-good bg-good-bg' : 'border-line bg-surface hover:border-primary'}`}>
              <Symbol symbol={c.symbol} className="text-5xl" />{c.label}
            </button>
          );
        })}
      </div>
      {state === 'retry' && <Feedback kind="hint" title="Coba lagi" message="Dengarkan atau baca instruksinya sekali lagi." />}
      {state === 'ok' && <Feedback kind="good" title="Benar!" message="Kamu mengikuti instruksi dengan baik." />}
      <div className="flex flex-wrap gap-3">
        <Button onClick={next} variant={state === 'ok' ? 'primary' : 'soft'}>
          {state === 'ok' ? 'Instruksi berikutnya' : <><SkipForward className="h-5 w-5" aria-hidden="true" /> Lewati</>}
        </Button>
      </div>
    </div>
  );
}
