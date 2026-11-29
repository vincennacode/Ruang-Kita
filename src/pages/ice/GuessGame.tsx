import { useMemo, useState } from 'react';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { IceShell, IceDone } from './IceShell';
import { Button, SpeakButton } from '../../components/ui';
import { Feedback } from '../../components/Feedback';
import { GUESS_ITEMS } from '../../data/icebreaking';
import { pick, shuffle } from '../../lib/random';
import { useIceSettings } from '../../context/IceSettingsContext';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';

export default function GuessGame() {
  const [seed, setSeed] = useState(0);
  const [i, setI] = useState(0);
  const { level } = useIceSettings();
  const { settings, cue, say } = useSettings();
  const { complete } = useProgress();
  // `seed` changes on "Main lagi" to draw a new set of pictures
  const rounds = useMemo(() => pick(GUESS_ITEMS, 4), [seed]);
  const [clues, setClues] = useState(level === 'mudah' || settings.simpleMode ? 1 : 0);
  const [tried, setTried] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const done = i >= rounds.length;
  const item = rounds[Math.min(i, rounds.length - 1)];
  const nOpts = settings.simpleMode || level === 'mudah' ? 2 : level === 'sedang' ? 3 : 4;
  const options = useMemo(() => shuffle([item.answer, ...item.others.slice(0, nOpts - 1)]), [item, nOpts]);
  // Zoom: starts close-up, zooms out with every clue; fully visible once solved or in simple mode.
  const zoom = solved || settings.simpleMode ? 1 : [3.2, 2.2, 1.5, 1][Math.min(clues, 3)];

  const reset = (n: number) => { setI(n); setClues(level === 'mudah' || settings.simpleMode ? 1 : 0); setTried([]); setSolved(false); };
  const restart = () => { setSeed((s) => s + 1); reset(0); };
  const choose = (o: string) => {
    if (solved) return;
    if (o === item.answer) { setSolved(true); cue('success'); say(`Hebat! Itu ${item.answer}.`); if (i === rounds.length - 1) complete('ice:tebak'); }
    else { setTried((t) => [...t, o]); cue('retry'); if (clues < item.clues.length) setClues((c) => c + 1); }
  };

  return (
    <IceShell id="tebak" instruction="Lihat gambarnya. Pakai petunjuk kalau perlu, lalu pilih jawabannya." onRestart={restart} onSkip={done ? undefined : () => reset(i + 1)} skipLabel="Lewati gambar">
      {done ? <IceDone title="Tebakanmu hebat!" message="Kamu sudah menebak semua gambar." onAgain={restart} /> : (
        <section aria-labelledby="g-q" className="flex flex-col gap-5">
          <p className="font-semibold text-muted">Gambar {i + 1} dari {rounds.length}</p>
          <div className="grid gap-5 sm:grid-cols-[auto_1fr] sm:items-center">
            <div className="mx-auto flex h-56 w-56 items-center justify-center overflow-hidden rounded-blob border-4 border-primary bg-surface" role="img" aria-label={solved ? item.answer : 'Gambar rahasia, sebagian terlihat'}>
              <span className="text-[9rem] leading-none transition-transform duration-500" style={{ transform: `scale(${zoom})` }} aria-hidden="true">{item.symbol}</span>
            </div>
            <div className="flex flex-col gap-3">
              <h2 id="g-q" className="text-2xl font-bold">Gambar apa ini?</h2>
              <ul className="flex flex-col gap-2" aria-live="polite">
                {item.clues.slice(0, clues).map((c, n) => (
                  <li key={c} className="flex items-center gap-2 rounded-2xl bg-sun px-4 py-2 font-semibold"><Lightbulb className="h-5 w-5 shrink-0 text-primary" aria-hidden="true" /> Petunjuk {n + 1}: {c}</li>
                ))}
              </ul>
              {!solved && clues < item.clues.length && (
                <Button variant="soft" className="self-start" onClick={() => { setClues((c) => c + 1); say(item.clues[clues]); }}>
                  <Lightbulb className="h-5 w-5" aria-hidden="true" /> Minta petunjuk
                </Button>
              )}
            </div>
          </div>
          <div className={`grid gap-3 ${options.length > 2 ? 'sm:grid-cols-2' : 'grid-cols-2'}`}>
            {options.map((o) => {
              const right = solved && o === item.answer, wrong = tried.includes(o);
              return (
                <div key={o} className="relative">
                  <button type="button" onClick={() => choose(o)} aria-label={o + (right ? ', benar' : wrong ? ', coba yang lain' : '')}
                    className={`rk-outline min-h-[80px] w-full rounded-3xl border-[3px] px-4 font-display text-2xl font-semibold ${right ? 'border-good bg-good-bg text-good' : wrong ? 'border-dashed border-hint bg-hint-bg text-hint' : 'border-line bg-surface hover:border-primary'}`}>
                    {o}
                  </button>
                  <SpeakButton text={o} className="absolute right-2 top-1/2 !h-10 !w-10 -translate-y-1/2" />
                </div>
              );
            })}
          </div>
          {tried.length > 0 && !solved && <Feedback kind="hint" title="Hampir!" message="Lihat petunjuk baru di atas, lalu coba lagi." />}
          {solved && (
            <div className="flex flex-col items-start gap-3">
              <Feedback kind="good" title={`Benar, itu ${item.answer}!`} message={item.clues.join('. ') + '.'} />
              <Button onClick={() => reset(i + 1)}>{i + 1 >= rounds.length ? 'Selesai' : 'Gambar berikutnya'} <ArrowRight className="h-5 w-5" aria-hidden="true" /></Button>
            </div>
          )}
        </section>
      )}
    </IceShell>
  );
}
