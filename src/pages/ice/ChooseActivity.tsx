import { useState } from 'react';
import { ArrowRight, Volume2 } from 'lucide-react';
import { IceShell } from './IceShell';
import { DrawingPad } from './DrawingPad';
import { Button, Symbol } from '../../components/ui';
import { CHOICE_ACTIVITIES, LISTEN_STORY, type ChoiceActivityId } from '../../data/icebreaking';
import { categoryRoute } from '../../data/materi';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';
import { href } from '../../router';

const BREATH = ['Duduk dengan nyaman.', 'Tarik napas pelan lewat hidung.', 'Tahan sebentar.', 'Hembuskan pelan lewat mulut.', 'Kamu bisa mengulang sebanyak yang kamu mau.'];

function Rest() {
  const [step, setStep] = useState(0);
  const { say } = useSettings();
  return (
    <div className="flex flex-col items-center gap-6 rounded-blob bg-lilac p-8 text-center">
      <div className="rk-breathe flex h-44 w-44 items-center justify-center rounded-full bg-surface shadow-lift" aria-hidden="true"><span className="text-6xl">🌙</span></div>
      <p className="font-display text-3xl font-semibold" aria-live="polite">{BREATH[step]}</p>
      <div className="flex flex-wrap justify-center gap-3">
        <Button onClick={() => { const n = (step + 1) % BREATH.length; setStep(n); say(BREATH[n]); }}>Langkah berikutnya</Button>
        <Button variant="soft" onClick={() => say(BREATH[step])}><Volume2 className="h-5 w-5" aria-hidden="true" /> Bacakan</Button>
      </div>
      <p className="text-muted">Lingkaran membesar dan mengecil pelan. Tidak ada batas waktu: istirahat selama kamu butuh.</p>
    </div>
  );
}

function Listen() {
  const { say, settings } = useSettings();
  return (
    <div className="flex flex-col gap-4 rounded-blob bg-sky p-6">
      <h3 className="font-display text-2xl font-semibold">Kiki si Kupu-kupu 🦋</h3>
      <p className="max-w-prose text-lg leading-relaxed">{LISTEN_STORY}</p>
      {settings.voice ? (
        <Button className="self-start" onClick={() => say(LISTEN_STORY)}><Volume2 className="h-5 w-5" aria-hidden="true" /> Dengarkan cerita</Button>
      ) : <p className="text-sm text-muted">Suara sedang dimatikan di panel Aksesibilitas. Ceritanya bisa dibaca di atas.</p>}
    </div>
  );
}

/** The child decides. Every choice is affirmed, then opens something real to do. */
export default function ChooseActivity() {
  const [choice, setChoice] = useState<ChoiceActivityId | null>(null);
  const { cue, say } = useSettings();
  const { complete } = useProgress();
  const sel = CHOICE_ACTIVITIES.find((a) => a.id === choice);

  const choose = (id: ChoiceActivityId) => {
    const a = CHOICE_ACTIVITIES.find((x) => x.id === id)!;
    setChoice(id); cue('success'); say(`Kamu memilih ${a.label.toLowerCase()}. Pilihan yang bagus!`); complete('ice:aktivitas');
  };

  return (
    <IceShell id="aktivitas" instruction="Kamu mau melakukan apa sekarang? Semua pilihan boleh." onRestart={() => setChoice(null)}>
      {!sel ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {CHOICE_ACTIVITIES.map((a) => (
            <li key={a.id}>
              <button type="button" onClick={() => choose(a.id)} className="rk-outline flex min-h-[150px] w-full flex-col items-center justify-center gap-2 rounded-3xl border-[3px] border-line bg-surface p-4 font-display text-xl font-semibold hover:border-primary">
                <Symbol symbol={a.symbol} className="text-6xl" />{a.label}
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <div className="flex flex-col gap-5">
          <div role="status" className="flex items-center gap-4 rounded-blob bg-good-bg p-5">
            <Symbol symbol={sel.symbol} className="text-5xl" />
            <div><p className="font-display text-2xl font-semibold text-good">Kamu memilih {sel.label.toLowerCase()}. Pilihan yang bagus!</p><p>{sel.text}</p></div>
          </div>
          {choice === 'menggambar' && <DrawingPad />}
          {choice === 'istirahat' && <Rest />}
          {choice === 'mendengarkan' && <Listen />}
          {choice === 'membaca' && (
            <a href={href(categoryRoute('literasi'))} className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-6 py-3 text-lg font-semibold text-on-primary no-underline">Buka materi Literasi <ArrowRight className="h-5 w-5" aria-hidden="true" /></a>
          )}
          {choice === 'bermain' && (
            <a href={href('bermain')} className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-6 py-3 text-lg font-semibold text-on-primary no-underline">Buka Ruang Bermain <ArrowRight className="h-5 w-5" aria-hidden="true" /></a>
          )}
          <Button variant="soft" className="self-start" onClick={() => setChoice(null)}>Pilih aktivitas lain</Button>
        </div>
      )}
    </IceShell>
  );
}
