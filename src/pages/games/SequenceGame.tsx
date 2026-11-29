import { useMemo, useState } from 'react';
import { ArrowRight, Undo2 } from 'lucide-react';
import { GameShell } from './GameShell';
import { Celebration, Feedback } from '../../components/Feedback';
import { Button, SpeakButton, Symbol } from '../../components/ui';
import { GAMES, SEQUENCES } from '../../data/games';
import type { Difficulty } from '../../data/types';
import { shuffle } from '../../lib/random';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';

const game = GAMES.find((g) => g.id === 'urutan')!;
const STEP_LIMIT: Record<Difficulty, number> = { mudah: 3, sedang: 4, menantang: 5 };

export default function SequenceGame() {
  const { defaultDifficulty } = useProgress();
  const [level, setLevel] = useState<Difficulty>(defaultDifficulty);
  const [seed, setSeed] = useState(0);
  return (
    <GameShell game={game} level={level} onLevel={(l) => { setLevel(l); setSeed((s) => s + 1); }} instruction="Sentuh gambar sesuai urutan: mana yang dilakukan pertama, lalu berikutnya.">
      <Board key={`${level}-${seed}`} level={level} onRestart={() => setSeed((s) => s + 1)} />
    </GameShell>
  );
}

function Board({ level, onRestart }: { level: Difficulty; onRestart: () => void }) {
  const { cue, say } = useSettings();
  const { complete } = useProgress();
  const [seqIndex, setSeqIndex] = useState(0);
  const seq = SEQUENCES[seqIndex];
  const steps = useMemo(() => seq.steps.slice(0, STEP_LIMIT[level]), [seq, level]);
  const pool = useMemo(() => {
    let s = shuffle(steps);
    // never start already in order
    if (s.every((x, i) => x === steps[i]) && steps.length > 1) s = [...s.slice(1), s[0]];
    return s;
  }, [steps]);
  const [placed, setPlaced] = useState<string[]>([]);
  const [hint, setHint] = useState<string | null>(null);
  const [finished, setFinished] = useState(false);
  const done = placed.length === steps.length;

  const choose = (label: string) => {
    const expected = steps[placed.length].label;
    if (label === expected) {
      const next = [...placed, label];
      setPlaced(next);
      setHint(null);
      if (next.length === steps.length) { cue('success'); say(`Hebat! Urutan ${seq.title.toLowerCase()} sudah benar.`); }
      else { cue('tap'); say(label); }
    } else {
      setHint(`Belum yang ini. Apa yang kita lakukan ${placed.length === 0 ? 'pertama kali' : `setelah "${placed[placed.length - 1].toLowerCase()}"`}?`);
      cue('retry');
    }
  };

  const nextSequence = () => {
    if (seqIndex + 1 >= SEQUENCES.length) { complete('bermain:urutan'); setFinished(true); cue('success'); return; }
    setSeqIndex((i) => i + 1); setPlaced([]); setHint(null);
  };

  if (finished) return <Celebration title="Semua urutan benar!" message="Kamu sudah menyusun semua kegiatan sehari-hari." onAgain={onRestart} />;

  return (
    <section aria-labelledby="seq-title" className="flex flex-col gap-6">
      <p className="font-semibold text-muted">Kegiatan {seqIndex + 1} dari {SEQUENCES.length}</p>
      <h2 id="seq-title" className="text-3xl font-bold">{seq.title}</h2>

      <div>
        <h3 className="mb-3 font-display text-lg font-semibold">Urutan kamu</h3>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {steps.map((_, i) => {
            const label = placed[i];
            const s = steps.find((x) => x.label === label);
            return (
              <li key={i} className={`flex min-h-[120px] flex-col items-center justify-center gap-1 rounded-3xl border-[3px] p-3 text-center ${s ? 'border-good bg-good-bg' : 'border-dashed border-line bg-surface'}`}>
                <span className="font-display text-sm font-bold text-muted">Langkah {i + 1}</span>
                {s ? (
                  <>
                    <Symbol symbol={s.symbol} className="text-4xl" />
                    <span className="font-semibold">{s.label}</span>
                  </>
                ) : (
                  <span className="text-muted">kosong</span>
                )}
              </li>
            );
          })}
        </ol>
      </div>

      {!done && (
        <div>
          <h3 className="mb-3 font-display text-lg font-semibold">Pilih langkah {placed.length + 1}</h3>
          <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
            {pool.filter((s) => !placed.includes(s.label)).map((s) => (
              <li key={s.label} className="relative">
                <button
                  type="button"
                  onClick={() => choose(s.label)}
                  className="rk-outline flex min-h-[140px] w-full flex-col items-center justify-center gap-2 rounded-3xl border-[3px] border-line bg-surface p-3 font-semibold hover:-translate-y-0.5 hover:border-primary"
                >
                  <Symbol symbol={s.symbol} className="text-5xl" />
                  {s.label}
                </button>
                <SpeakButton text={s.label} className="absolute right-1 top-1 !h-10 !w-10" />
              </li>
            ))}
          </ul>
        </div>
      )}

      {hint && <Feedback kind="hint" title="Tidak apa-apa, coba lagi" message={hint} />}
      {placed.length > 0 && !done && (
        <Button variant="ghost" className="self-start" onClick={() => { setPlaced((p) => p.slice(0, -1)); setHint(null); }}>
          <Undo2 className="h-5 w-5" aria-hidden="true" /> Batalkan langkah terakhir
        </Button>
      )}
      {done && (
        <div className="flex flex-col gap-4">
          <Feedback kind="good" title="Urutannya benar!" message={steps.map((s) => s.label).join(', lalu ') + '.'} />
          <Button onClick={nextSequence} className="self-center text-lg">
            {seqIndex + 1 >= SEQUENCES.length ? 'Selesai' : 'Kegiatan berikutnya'} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
      )}
    </section>
  );
}
