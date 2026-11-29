import { useMemo, useState } from 'react';
import { ArrowRight, Shuffle } from 'lucide-react';
import { GameShell } from './GameShell';
import { Celebration, Feedback } from '../../components/Feedback';
import { Button } from '../../components/ui';
import { SceneArt, SceneTile } from '../../components/PuzzleScenes';
import { GAMES, PUZZLE_SCENES } from '../../data/games';
import type { Difficulty } from '../../data/types';
import { shuffle } from '../../lib/random';
import { useSettings } from '../../context/SettingsContext';
import { useProgress } from '../../context/ProgressContext';

const game = GAMES.find((g) => g.id === 'puzzle')!;
const GRID: Record<Difficulty, number> = { mudah: 2, sedang: 3, menantang: 3 };

function scramble(count: number): number[] {
  let order = shuffle(Array.from({ length: count }, (_, i) => i));
  while (order.every((p, i) => p === i)) order = shuffle(order);
  return order;
}

export default function PuzzleGame() {
  const { defaultDifficulty } = useProgress();
  const [level, setLevel] = useState<Difficulty>(defaultDifficulty);
  const [seed, setSeed] = useState(0);
  return (
    <GameShell game={game} level={level} onLevel={(l) => { setLevel(l); setSeed((s) => s + 1); }} instruction="Sentuh satu kepingan, lalu sentuh kepingan lain untuk menukarnya. Susun sampai gambarnya sama dengan contoh.">
      <Board key={`${level}-${seed}`} level={level} onRestart={() => setSeed((s) => s + 1)} />
    </GameShell>
  );
}

function Board({ level, onRestart }: { level: Difficulty; onRestart: () => void }) {
  const { cue, say, settings } = useSettings();
  const { complete } = useProgress();
  const grid = GRID[level];
  const count = grid * grid;
  const [sceneIndex, setSceneIndex] = useState(0);
  const scene = PUZZLE_SCENES[sceneIndex];
  const initial = useMemo(() => scramble(count), [count]);
  const [order, setOrder] = useState<number[]>(initial);
  const [selected, setSelected] = useState<number | null>(null);
  const [finished, setFinished] = useState(false);
  // Numbers on pieces help at "mudah" and "sedang", and always in simple mode.
  const showNumbers = level !== 'menantang' || settings.simpleMode;
  const solved = order.every((p, i) => p === i);
  const correctCount = order.filter((p, i) => p === i).length;

  const tap = (slot: number) => {
    if (solved) return;
    if (selected === null) { setSelected(slot); cue('tap'); return; }
    if (selected === slot) { setSelected(null); return; }
    const next = [...order];
    [next[selected], next[slot]] = [next[slot], next[selected]];
    setOrder(next);
    setSelected(null);
    if (next.every((p, i) => p === i)) { cue('success'); say('Hebat! Gambarnya sudah utuh.'); }
    else cue('tap');
  };

  const nextScene = () => {
    if (sceneIndex + 1 >= PUZZLE_SCENES.length) { complete('bermain:puzzle'); setFinished(true); cue('success'); return; }
    setSceneIndex((i) => i + 1); setOrder(scramble(count)); setSelected(null);
  };

  if (finished) return <Celebration title="Puzzle selesai!" message="Kamu sudah menyusun semua gambar." onAgain={onRestart} />;

  return (
    <section aria-labelledby="pz-title" className="flex flex-col gap-6">
      <p className="font-semibold text-muted">Gambar {sceneIndex + 1} dari {PUZZLE_SCENES.length}</p>
      <h2 id="pz-title" className="text-3xl font-bold">{scene.title}</h2>
      <div className="grid items-start gap-6 md:grid-cols-[1fr_220px]">
        <div>
          <ul
            className="grid aspect-square w-full max-w-[460px] gap-1.5 rounded-3xl bg-line p-1.5"
            style={{ gridTemplateColumns: `repeat(${grid}, minmax(0, 1fr))` }}
            aria-label={`Papan puzzle ${grid} kali ${grid}`}
          >
            {order.map((piece, slot) => {
              const isSel = selected === slot;
              const inPlace = piece === slot;
              return (
                <li key={slot} className="aspect-square">
                  <button
                    type="button"
                    onClick={() => tap(slot)}
                    aria-pressed={isSel}
                    aria-label={`Posisi ${slot + 1}: kepingan ${piece + 1}${inPlace ? ', sudah di tempatnya' : ''}${isSel ? ', dipilih' : ''}`}
                    className={`rk-outline relative block h-full w-full overflow-hidden rounded-xl bg-surface ${isSel ? 'ring-[6px] ring-[var(--accent)] ring-offset-2 ring-offset-[var(--primary)]' : ''}`}
                  >
                    <SceneTile id={scene.id} piece={piece} grid={grid} />
                    {showNumbers && (
                      <span className="absolute left-1.5 top-1.5 flex h-7 min-w-7 items-center justify-center rounded-full bg-surface px-1.5 font-display text-sm font-bold text-ink shadow-soft" aria-hidden="true">
                        {piece + 1}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
          <p className="mt-3 font-semibold text-muted" aria-live="polite">
            {solved ? 'Gambar sudah utuh.' : selected !== null ? `Kepingan di posisi ${selected + 1} dipilih. Sekarang pilih tempat tujuannya.` : `${correctCount} dari ${count} kepingan sudah di tempatnya.`}
          </p>
        </div>
        <aside className="flex flex-col gap-3">
          <p className="font-display text-lg font-semibold">Contoh gambar</p>
          <svg viewBox="0 0 300 300" className="w-full max-w-[220px] rounded-2xl border-2 border-line" role="img" aria-label={`Contoh: ${scene.title}`}>
            <SceneArt id={scene.id} />
          </svg>
          {showNumbers && <p className="text-sm text-muted">Urutkan angka 1 sampai {count} dari kiri atas ke kanan bawah.</p>}
          <Button variant="soft" onClick={() => { setOrder(scramble(count)); setSelected(null); }}>
            <Shuffle className="h-5 w-5" aria-hidden="true" /> Acak ulang
          </Button>
        </aside>
      </div>
      {solved && (
        <div className="flex flex-col gap-4">
          <Feedback kind="good" title="Gambarnya utuh!" message="Semua kepingan sudah di tempat yang benar." />
          <Button onClick={nextScene} className="self-center text-lg">
            {sceneIndex + 1 >= PUZZLE_SCENES.length ? 'Selesai' : 'Gambar berikutnya'} <ArrowRight className="h-5 w-5" aria-hidden="true" />
          </Button>
        </div>
      )}
    </section>
  );
}
