import { useState } from 'react';
import { ArrowRight, Check } from 'lucide-react';
import { IceShell, IceDone } from './IceShell';
import { Button, SpeakButton, Symbol } from '../../components/ui';
import { Feedback } from '../../components/Feedback';
import { FOLLOW_TASKS } from '../../data/icebreaking';
import { useIceSettings } from '../../context/IceSettingsContext';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';

/** "Kak Rara berkata": simple instructions, every one can be done by tapping or skipped. No tricks. */
export default function FollowGame() {
  const { level } = useIceSettings();
  const { cue, say } = useSettings();
  const { complete } = useProgress();
  const tasks = FOLLOW_TASKS.slice(0, level === 'mudah' ? 4 : level === 'sedang' ? 6 : 8);
  const [i, setI] = useState(0);
  const [state, setState] = useState<'idle' | 'retry' | 'ok'>('idle');
  const done = i >= tasks.length;
  const t = tasks[Math.min(i, tasks.length - 1)];

  const restart = () => { setI(0); setState('idle'); };
  const next = () => { const n = i + 1; setI(n); setState('idle'); if (n >= tasks.length) complete('ice:ikuti'); };
  const ok = () => { setState('ok'); cue('success'); say('Hebat!'); };
  const tryPick = (id: string, target: string) => (id === target ? ok() : (setState('retry'), cue('retry')));
  const line = `Kak Rara berkata: ${t.text}`;

  return (
    <IceShell id="ikuti" instruction="Dengarkan atau baca instruksi Kak Rara. Lakukan kalau nyaman, atau tekan Lewati." onRestart={restart} onSkip={done ? undefined : next}>
      {done ? <IceDone title="Kamu pendengar yang hebat!" message="Semua instruksi sudah selesai." onAgain={restart} /> : (
        <section aria-labelledby="f-q" className="flex flex-col gap-5">
          <p className="font-semibold text-muted">Instruksi {i + 1} dari {tasks.length}</p>
          <div className="flex items-center gap-4 rounded-blob bg-mint p-6">
            <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-surface text-5xl" aria-hidden="true">👩‍🏫</span>
            <div><p className="text-sm font-semibold text-muted">Kak Rara berkata:</p><h2 id="f-q" className="font-display text-2xl font-bold" aria-live="polite">{t.text}</h2></div>
            <SpeakButton text={line} className="ml-auto" size="lg" />
          </div>

          {t.kind === 'gerak' && (
            <div className="flex flex-col items-center gap-4 rounded-blob bg-surface p-6 text-center shadow-soft">
              <Symbol symbol={t.symbol} className="text-8xl" />
              <p className="text-muted">{t.alt} Gerakan ini tidak wajib.</p>
              <Button variant="accent" className="text-lg" onClick={ok}><Check className="h-5 w-5" aria-hidden="true" /> Sudah / <span aria-hidden="true">{t.symbol}</span><span className="sr-only">tombol gerakan</span></Button>
            </div>
          )}
          {t.kind === 'pilih' && (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {t.options.map((o) => (
                <button key={o.id} type="button" onClick={() => tryPick(o.id, t.target)}
                  className={`rk-outline flex min-h-[130px] flex-col items-center justify-center gap-2 rounded-3xl border-[3px] font-semibold ${state === 'ok' && o.id === t.target ? 'border-good bg-good-bg' : 'border-line bg-surface hover:border-primary'}`}>
                  <Symbol symbol={o.symbol} className="text-6xl" />{o.label}
                </button>
              ))}
            </div>
          )}
          {t.kind === 'tombol' && (
            <div className="flex flex-wrap justify-center gap-4">
              {t.buttons.map((b) => (
                <button key={b.id} type="button" onClick={() => tryPick(b.id, t.target)} aria-label={`Tombol ${b.label}`}
                  className={`rk-outline flex h-32 w-32 flex-col items-center justify-center gap-1 rounded-full border-4 font-semibold shadow-lift ${state === 'ok' && b.id === t.target ? 'border-good bg-good-bg' : 'border-primary bg-surface hover:bg-sky'}`}>
                  <span className="text-5xl" aria-hidden="true">{b.symbol}</span><span className="text-sm">{b.label}</span>
                </button>
              ))}
            </div>
          )}

          {state === 'retry' && <Feedback kind="hint" title="Coba lagi" message="Dengarkan instruksinya sekali lagi, pelan-pelan saja." />}
          {state === 'ok' && (
            <div className="flex flex-col items-start gap-3">
              <Feedback kind="good" title="Hebat, kamu mengikuti instruksi!" />
              <Button onClick={next}>{i + 1 >= tasks.length ? 'Selesai' : 'Instruksi berikutnya'} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Button>
            </div>
          )}
        </section>
      )}
    </IceShell>
  );
}
