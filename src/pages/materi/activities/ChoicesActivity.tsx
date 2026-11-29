import { useState } from 'react';
import { ArrowRight, RotateCcw } from 'lucide-react';
import { Button, SpeakButton, Symbol } from '../../../components/ui';
import { Feedback } from '../../../components/Feedback';
import { useSettings } from '../../../context/SettingsContext';

type Situation = { scene: string; text: string; options: { label: string; symbol: string; feedback: string }[] };

/** Every option is accepted; feedback is warm and descriptive, never "salah". */
export function ChoicesActivity({ prompt, situations, onComplete }: { prompt: string; situations: Situation[]; onComplete: () => void }) {
  const [i, setI] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const { cue, say } = useSettings();
  const s = situations[i];
  const choose = (n: number) => { setPicked(n); cue('success'); say(s.options[n].feedback); };
  const next = () => { if (i + 1 >= situations.length) { onComplete(); setI(0); } else setI(i + 1); setPicked(null); };

  return (
    <div className="flex flex-col gap-5">
      <p className="font-semibold text-muted">Situasi {i + 1} dari {situations.length}</p>
      <div className="flex items-center gap-4 rounded-blob bg-bg p-6">
        <Symbol symbol={s.scene} className="text-7xl" />
        <div>
          <p className="font-display text-2xl font-semibold">{s.text}</p>
          <p className="text-muted">{prompt}</p>
        </div>
        <SpeakButton text={`${s.text} ${prompt}`} className="ml-auto" />
      </div>
      <div className="grid gap-3 sm:grid-cols-3">
        {s.options.map((o, n) => (
          <button key={o.label} type="button" onClick={() => choose(n)} aria-pressed={picked === n}
            className={`rk-outline flex min-h-[120px] flex-col items-center justify-center gap-2 rounded-3xl border-[3px] p-4 text-center font-semibold ${picked === n ? 'border-primary bg-sky' : 'border-line bg-surface hover:border-primary'}`}>
            <Symbol symbol={o.symbol} className="text-5xl" />{o.label}
          </button>
        ))}
      </div>
      {picked !== null && <Feedback kind="good" title="Terima kasih sudah memilih" message={s.options[picked].feedback} />}
      <div className="flex flex-wrap gap-3">
        <Button onClick={next} variant={picked !== null ? 'primary' : 'soft'}>
          {i + 1 >= situations.length ? 'Selesai, mulai lagi' : picked !== null ? 'Situasi berikutnya' : 'Lewati'} <ArrowRight className="h-5 w-5" aria-hidden="true" />
        </Button>
        {picked !== null && <Button variant="soft" onClick={() => setPicked(null)}><RotateCcw className="h-5 w-5" aria-hidden="true" /> Pilih ulang</Button>}
      </div>
    </div>
  );
}
